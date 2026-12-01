---
topic: ACE & MQ
title: Validate Input and Return a Clean HTTP 400 Error
---

1. Wire `HTTPInput` -> Main `Compute` node -> `HTTPReply`, and wire the `HTTPInput` `Catch` terminal (or a `TryCatch` `Catch` terminal) -> Catch `Compute` node (`Compute mode` = `LocalEnvironment And Message`) -> `HTTPReply`.
2. Send an incoming `JSON` payload missing the required `email` field.
   ```json
   {
     "name": "Mona"
   }
   ```
3. In the Main `Compute` node, validate `InputRoot.JSON.Data.email` with `COALESCE` and raise `THROW USER EXCEPTION MESSAGE 2951` when missing or empty.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           IF COALESCE(InputRoot.JSON.Data.email, '') = '' THEN
               THROW USER EXCEPTION
                   MESSAGE 2951
                   VALUES('email is required');
           END IF;

           CALL CopyEntireMessage();
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing the validation module.
   3: Defines the main `Compute` module performing input validation.
   4: Declares the `Main()` entry point returning `BOOLEAN`.
   5: Opens the `Main` function body.
   6: Safely checks whether `email` is missing (`NULL`) or empty string `''` by coercing `NULL` to `''` with `COALESCE`.
   7-9: Raises a `USER EXCEPTION` with catalog number `2951` and text `'email is required'`, routing execution to the flow's `Catch` terminal.
   10: Ends the validation guard.
   12: Passes valid requests through untouched by copying headers and message body via `CopyEntireMessage()`.
   13: Returns `TRUE` to propagate the valid message downstream.
   14: Ends `Main()`.
   15: Ends the `Compute` module.
   ```
4. In the Catch `Compute` node, walk `InputExceptionList.*[1]` downward using `MOVE e LASTCHILD` to capture the deepest `Insert[1].Text`, set `OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400`, and return a clean `JSON` error.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <CatchComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE msg CHARACTER 'Unexpected error';
           DECLARE e   REFERENCE TO InputExceptionList.*[1];

           WHILE LASTMOVE(e) DO
               IF e.Insert[1].Text IS NOT NULL THEN
                   SET msg = e.Insert[1].Text;
               END IF;
               MOVE e LASTCHILD;
           END WHILE;

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
           SET OutputRoot.JSON.Data.error = msg;

           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing the error-handling module.
   3: Defines the Catch `Compute` module wired from the `Catch` terminal to `HTTPReply`.
   4: Entry-point `Main()` function that formats the caught exception tree into JSON.
   5: Begins the `Main` function body.
   6: Copies `InputRoot.Properties` into `OutputRoot.Properties` so encoding and metadata remain intact.
   7: Attaches a `JSON` parser domain root to `OutputRoot`.
   9: Sets a safe fallback message `'Unexpected error'` in case the exception lacks detail text.
   10: Points `REFERENCE` `e` at the top-level exception child in `InputExceptionList.*[1]` (e.g., `RecoverableException` or `UserException`).
   12: Traverses downward through nested exception nodes while each `LASTCHILD` move succeeds.
   13: Checks whether the current exception node carries an `Insert[1].Text` diagnostic parameter.
   14: Overwrites `msg` with this node's insert text so the deepest root cause wins at loop end.
   15: Closes the `IS NOT NULL` check.
   16: Descends one level deeper to the last child element of the current exception node.
   17: Ends the exception tree traversal loop.
   19: Instructs `HTTPReply` to respond with HTTP status `400 Bad Request` via `OutputLocalEnvironment`.
   20: Writes the extracted root error text into `OutputRoot.JSON.Data.error`.
   22: Returns `TRUE` to propagate the HTTP `400` status and JSON body to `HTTPReply`.
   23: Ends `Main()`.
   24: Ends the Catch `Compute` module.
   ```
   > Note: Walking with `MOVE e LASTCHILD` traverses outer flow wrappers down to the deepest root cause so the last `Insert[1].Text` wins; set `Compute mode` = `LocalEnvironment And Message` on the Catch `Compute` node so `HTTPReply` sends status `400`.
5. Verify the HTTP `400` JSON response body.
   ```json
   {
     "error": "email is required"
   }
   ```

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
   > Note: Walking with `MOVE e LASTCHILD` traverses outer flow wrappers down to the deepest root cause so the last `Insert[1].Text` wins; set `Compute mode` = `LocalEnvironment And Message` on the Catch `Compute` node so `HTTPReply` sends status `400`.
5. Verify the HTTP `400` JSON response body.
   ```json
   {
     "error": "email is required"
   }
   ```

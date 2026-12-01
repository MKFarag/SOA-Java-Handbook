---
topic: Nice to know
linkDomain: ACE & MQ
title: Return Deepest BIP Number and Text from ExceptionList as JSON
---

1. Wire a Catch `Compute` node (`Compute mode` = `LocalEnvironment And Message`) on the flow `Catch` path leading to `HTTPReply`.
2. Walk `InputExceptionList.*[1]` downward with `MOVE e LASTCHILD` to extract the deepest `e.Number`, `e.Text`, and `e.Insert[1].Text`, set `OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 500`, and write the `JSON` response.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <CatchComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE bipNum  INTEGER   0;
           DECLARE bipText CHARACTER 'Unknown ACE error';
           DECLARE detail  CHARACTER '';
           DECLARE e       REFERENCE TO InputExceptionList.*[1];

           WHILE LASTMOVE(e) DO
               IF e.Number IS NOT NULL THEN
                   SET bipNum = e.Number;
               END IF;
               IF e.Text IS NOT NULL THEN
                   SET bipText = e.Text;
               END IF;
               IF e.Insert[1].Text IS NOT NULL THEN
                   SET detail = e.Insert[1].Text;
               END IF;
               MOVE e LASTCHILD;
           END WHILE;

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 500;
           SET OutputRoot.JSON.Data.bipNumber = bipNum;
           SET OutputRoot.JSON.Data.bipText   = bipText;
           SET OutputRoot.JSON.Data.detail    = CASE WHEN detail <> '' THEN detail ELSE bipText END;

           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing this fault-handler module.
   3: Defines the Catch `Compute` module extracting root-cause diagnostics from `InputExceptionList`.
   4: Declares the `Main()` entry point returning `BOOLEAN`.
   5: Opens the function body.
   6: Copies `InputRoot.Properties` into `OutputRoot.Properties` to retain encoding/CCSID metadata.
   7: Attaches the `JSON` domain root on `OutputRoot`.
   9: Initializes fallback integer `bipNum` to `0`.
   10: Initializes fallback summary `bipText` to `'Unknown ACE error'`.
   11: Initializes `detail` to `''` to hold the deepest `Insert[1].Text` value if present.
   12: Points cursor `e` at the top-level wrapper exception child in `InputExceptionList.*[1]`.
   14: Loops downward while `MOVE e LASTCHILD` successfully navigates into nested child exceptions.
   15: Checks if the current exception level contains a BIP catalog `Number`.
   16: Updates `bipNum` so the deepest exception's BIP code overwrites outer flow wrapper codes.
   17: Ends the `Number` check.
   18: Checks if the current exception level carries a `Text` description.
   19: Updates `bipText` so the deepest exception message wins.
   20: Ends the `Text` check.
   21: Checks if the current exception carries an `Insert[1].Text` cause string.
   22: Updates `detail` with the deepest insert parameter text.
   23: Ends the `Insert` check.
   24: Descends one level deeper to the last child element (moving toward the root cause).
   25: Ends the `WHILE` traversal loop.
   27: Sets HTTP `500` on `OutputLocalEnvironment` so `HTTPReply` returns a `500 Internal Server Error` status.
   28: Writes the extracted deepest BIP error number into `OutputRoot.JSON.Data.bipNumber`.
   29: Writes the extracted deepest BIP message into `OutputRoot.JSON.Data.bipText`.
   30: Writes `detail` when non-empty, or falls back cleanly to `bipText`.
   32: Returns `TRUE` to propagate `OutputLocalEnvironment` and the error JSON to `HTTPReply`.
   33: Ends `Main()`.
   34: Ends the Catch `Compute` module.
   ```
   > Note: Outer nodes in `InputExceptionList` are generic flow wrappers while the deepest child holds the root-cause error (such as `ParserException`); remember `Compute mode` = `LocalEnvironment And Message` so HTTP `500` is applied.
3. Verify the formatted HTTP `500` JSON error output.
   ```json
   {
     "bipNumber": 5025,
     "bipText": "XML parsing errors have occurred.",
     "detail": "Unexpected character at line 1"
   }
   ```

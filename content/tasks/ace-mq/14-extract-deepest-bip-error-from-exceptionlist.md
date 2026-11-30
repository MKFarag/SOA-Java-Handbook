---
topic: ACE & MQ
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
   > Note: Outer nodes in `InputExceptionList` are generic flow wrappers while the deepest child holds the root-cause error (such as `ParserException`); remember `Compute mode` = `LocalEnvironment And Message` so HTTP `500` is applied.
3. Verify the formatted HTTP `500` JSON error output.
   ```json
   {
     "bipNumber": 5025,
     "bipText": "XML parsing errors have occurred.",
     "detail": "Unexpected character at line 1"
   }
   ```

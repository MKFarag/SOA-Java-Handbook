---
topic: ACE & MQ
title: Enrich a Request from a Database (HTTP 404)
---

1. Configure the `Compute` node `Data source` property to `<DSN_Name>`, register DSN credentials with `mqsisetdbparms` (or the ACE vault), and set `Compute mode` to `LocalEnvironment And Message`.
   > Note: Leaving `Compute mode` as `Message` causes ACE to discard `OutputLocalEnvironment` and return HTTP `200 OK` even for a `404` error payload.
2. Receive the incoming `JSON` request containing `customerId`.
   ```json
   {
     "customerId": "1001"
   }
   ```
3. Run a parameterized `PASSTHRU` lookup into `Environment.Variables.cust[]`, branch on `EXISTS(Environment.Variables.cust[])`, and set `OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404` when no row matches.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE id CHARACTER InputRoot.JSON.Data.customerId;

           SET Environment.Variables.cust[] = PASSTHRU(
               'SELECT NAME, STATUS FROM <TableName> WHERE CUST_ID = ?',
               id
           );

           IF EXISTS(Environment.Variables.cust[]) THEN
               SET OutputRoot.JSON.Data.name   = Environment.Variables.cust.NAME;
               SET OutputRoot.JSON.Data.status = Environment.Variables.cust.STATUS;
           ELSE
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404;
               SET OutputRoot.JSON.Data.error = 'Customer not found';
           END IF;

           RETURN TRUE;
       END;
   END MODULE;
   ```
4. Verify the enriched HTTP `200` response versus the HTTP `404` miss response.
   ```json
   // When CUST_ID = '1001' exists (HTTP 200):
   {
     "name": "Mona",
     "status": "ACTIVE"
   }

   // When CUST_ID = '9999' does not exist (HTTP 404):
   {
     "error": "Customer not found"
   }
   ```

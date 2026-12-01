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
   ```explain
   1: Declares the broker schema namespace organizing this module.
   3: Defines the ESQL `Compute` module linked to the enrichment node.
   4: Declares `Main()`, which returns `BOOLEAN` to propagate `OutputRoot` and `OutputLocalEnvironment`.
   5: Begins the function body.
   6: Copies `Properties` and protocol headers (such as `HTTPInputHeader`) from `InputRoot` into `OutputRoot`.
   7: Creates the `JSON` domain root on `OutputRoot` for the response body.
   9: Reads `customerId` from the incoming JSON payload into a `CHARACTER` variable `id`.
   11-14: Runs a parameterized `PASSTHRU` SQL query against `<DSN_Name>` (binding `id` to `?` to block SQL injection) and stores result rows in `Environment.Variables.cust[]`.
   16: Checks whether the database returned at least one matching customer row.
   17: Maps the matched database column `NAME` into `OutputRoot.JSON.Data.name`.
   18: Maps the matched database column `STATUS` into `OutputRoot.JSON.Data.status`.
   19: Handles the empty-result branch when no row matched `customerId`.
   20: Sets HTTP `404` on `OutputLocalEnvironment` so `HTTPReply` returns a `404 Not Found` status (requires `Compute mode` = `LocalEnvironment And Message`).
   21: Populates the JSON error payload with `'Customer not found'`.
   22: Closes the `EXISTS(...)` branch.
   24: Returns `TRUE` to propagate both `OutputLocalEnvironment` and `OutputRoot` to `HTTPReply`.
   25: Closes the `Main` function.
   26: Ends the `Compute` module.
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

---
topic: ACE & MQ
title: Cache a Currency Lookup Table in a SHARED ROW
---

1. Configure the `Compute` node `Data source` property to `<DSN_Name>` and register credentials using `mqsisetdbparms` or the ACE vault.
2. Declare `DECLARE CURRENCY_CACHE SHARED ROW;` at module scope, load `CURRENCY_CACHE.Rate[]` once via `PASSTHRU` inside double-checked `BEGIN ATOMIC`, and query the cached rows with `THE(SELECT ITEM ...)`.
   ```esql
   BROKER SCHEMA <SchemaName>

   DECLARE CURRENCY_CACHE SHARED ROW;

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           -- Double-checked lazy initialization protected by BEGIN ATOMIC
           IF NOT EXISTS(CURRENCY_CACHE.Rate[]) THEN
               BEGIN ATOMIC
                   IF NOT EXISTS(CURRENCY_CACHE.Rate[]) THEN
                       SET CURRENCY_CACHE.Rate[] = PASSTHRU(
                           'SELECT CODE, RATE_TO_EGP FROM <CurrencyTableName>'
                       );
                   END IF;
               END;
           END IF;

           DECLARE curr CHARACTER UPPER(TRIM(COALESCE(InputRoot.JSON.Data.currency, 'EGP')));
           DECLARE amt  DECIMAL   CAST(COALESCE(InputRoot.JSON.Data.amount, 0) AS DECIMAL DEFAULT 0);
           DECLARE rate DECIMAL;

           IF curr = 'EGP' THEN
               SET rate = 1.00;
           ELSE
               SET rate = THE(
                   SELECT ITEM R.RATE_TO_EGP
                   FROM CURRENCY_CACHE.Rate[] AS R
                   WHERE R.CODE = curr
               );
           END IF;

           IF rate IS NULL THEN
               THROW USER EXCEPTION MESSAGE 2951 VALUES('Unsupported currency: ' || curr);
           END IF;

           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
           SET OutputRoot.JSON.Data.currency  = curr;
           SET OutputRoot.JSON.Data.amount    = amt;
           SET OutputRoot.JSON.Data.rate      = rate;
           SET OutputRoot.JSON.Data.amountEgp = ROUND(amt * rate, 2);
           RETURN TRUE;
       END;
   END MODULE;
   ```
   > Note: `SHARED ROW` persists across messages and threads until the Integration Server or flow restarts; double-checked `BEGIN ATOMIC` guarantees the SQL `PASSTHRU` executes only once on startup without locking subsequent requests.
3. Verify the converted `JSON` output for a sample `USD` request (with rate `49.50`).
   ```json
   // Input:
   { "currency": "USD", "amount": 100 }

   // Output:
   { "currency": "USD", "amount": 100, "rate": 49.50, "amountEgp": 4950.00 }
   ```

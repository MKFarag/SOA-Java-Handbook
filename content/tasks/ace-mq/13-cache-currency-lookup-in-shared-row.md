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
   ```explain
   1: Declares the broker schema namespace containing this shared-cache module.
   3: Declares a `SHARED ROW` tree (`CURRENCY_CACHE`) at module scope so cached rows persist across messages and threads until flow or server restart.
   5: Defines the ESQL `Compute` module that performs cached currency conversion.
   6: Entry-point `Main()` function executed for each incoming conversion request.
   7: Opens the `Main` function body.
   9: Fast lock-free outer check: skips synchronization entirely once `CURRENCY_CACHE.Rate[]` is already populated.
   10: Enters an atomic mutex section (`BEGIN ATOMIC`) so only one flow instance/thread can initialize the cache on cold start.
   11: Re-checks `NOT EXISTS(CURRENCY_CACHE.Rate[])` inside the lock (double-checked locking) in case another thread finished loading while this thread waited.
   12-14: Runs `PASSTHRU` once against `<DSN_Name>` to fetch all currency rows (`CODE`, `RATE_TO_EGP`) into `CURRENCY_CACHE.Rate[]`.
   15: Closes the inner existence check.
   16: Exits `BEGIN ATOMIC` and releases the thread lock.
   17: Closes the outer cold-start initialization check.
   19: Reads `currency`, defaults `NULL` to `'EGP'`, trims whitespace, and converts to uppercase for uniform matching.
   20: Parses `amount` as an exact `DECIMAL`, using `COALESCE(..., 0)` and `DEFAULT 0` to guard against missing or malformed values.
   21: Declares the lookup variable `rate` (starts as `NULL` until resolved).
   23: Short-circuits local Egyptian Pound inputs (`curr = 'EGP'`).
   24: Sets conversion `rate` directly to `1.00` without scanning `CURRENCY_CACHE`.
   25: Lookup branch for foreign currency codes (`USD`, `EUR`, etc.).
   26-30: Filters the in-memory `CURRENCY_CACHE.Rate[]` list by `R.CODE = curr` and unwraps the scalar `RATE_TO_EGP` value using `THE(SELECT ITEM ...)`.
   31: Closes the rate resolution branch.
   33: Guards against unknown currencies where `THE(SELECT ITEM ...)` returned `NULL`.
   34: Aborts the flow by throwing user exception `BIP2951` with `'Unsupported currency: ' || curr`.
   35: Closes the unsupported-currency guard.
   37: Copies input `Properties` and transport headers into `OutputRoot`.
   38: Creates the `JSON` parser domain root at the end of `OutputRoot`.
   39: Writes the normalized currency code to `OutputRoot.JSON.Data.currency`.
   40: Writes the parsed `DECIMAL` input amount to `OutputRoot.JSON.Data.amount`.
   41: Writes the resolved exchange rate to `OutputRoot.JSON.Data.rate`.
   42: Computes the converted EGP value (`amt * rate`) rounded to 2 decimal places using exact `DECIMAL` arithmetic.
   43: Returns `TRUE` to emit the converted JSON payload downstream.
   44: Ends `Main()`.
   45: Ends the `Compute` module.
   ```
   > Note: `SHARED ROW` persists across messages and threads until the Integration Server or flow restarts; double-checked `BEGIN ATOMIC` guarantees the SQL `PASSTHRU` executes only once on startup without locking subsequent requests.
3. Verify the converted `JSON` output for a sample `USD` request (with rate `49.50`).
   ```json
   // Input:
   { "currency": "USD", "amount": 100 }

   // Output:
   { "currency": "USD", "amount": 100, "rate": 49.50, "amountEgp": 4950.00 }
   ```

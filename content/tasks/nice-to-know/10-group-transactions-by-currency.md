---
topic: Nice to know
linkDomain: ACE & MQ
title: Group Transactions by Currency and Return Totals
---

1. Receive an incoming `JSON` payload containing a `transactions` array with `currency` and `amount`.
   ```json
   {
     "transactions": [
       { "currency": "EGP", "amount": 120.50 },
       { "currency": "USD", "amount": 40.00 },
       { "currency": "EGP", "amount": 80.00 }
     ]
   }
   ```
2. In a `Compute` node, create the `totals` target object with `CREATE FIELD`, iterate using `REFERENCE` and `MOVE NEXTSIBLING`, normalize currency keys with `UPPER(TRIM(...))`, and accumulate totals dynamically using field-name braces `totalsRef.{curr}`.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE totalsRef REFERENCE TO OutputRoot;
           CREATE FIELD OutputRoot.JSON.Data.totals AS totalsRef;

           DECLARE curr CHARACTER;
           DECLARE amt  DECIMAL;
           DECLARE t    REFERENCE TO InputRoot.JSON.Data.transactions.Item[1];

           WHILE LASTMOVE(t) DO
               SET curr = UPPER(TRIM(COALESCE(t.currency, 'UNKNOWN')));
               SET amt  = CAST(COALESCE(t.amount, 0) AS DECIMAL DEFAULT 0);

               SET totalsRef.{curr} = ROUND(COALESCE(totalsRef.{curr}, 0) + amt, 2);
               MOVE t NEXTSIBLING;
           END WHILE;

           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing this grouping module.
   3: Defines the ESQL `Compute` module aggregating amounts per currency.
   4: Declares the `Main()` entry point returning `BOOLEAN`.
   5: Opens the function body.
   6: Copies `Properties` and transport headers into `OutputRoot`.
   7: Creates the `JSON` domain root on `OutputRoot`.
   9: Declares placeholder `REFERENCE` `totalsRef` before binding it to the `totals` object.
   10: Creates empty JSON object `OutputRoot.JSON.Data.totals` and binds `totalsRef` to it via `AS`.
   12: Declares string key variable `curr` to hold the normalized currency code per iteration.
   13: Declares `DECIMAL` amount variable `amt` to avoid floating-point rounding drift.
   14: Initializes cursor `t` on the first transaction object in `transactions.Item[1]`.
   16: Iterates while `t` points to a valid sibling transaction element.
   17: Normalizes the currency code (`UPPER(TRIM(...))`), falling back to `'UNKNOWN'` when missing.
   18: Safely casts `t.amount` to `DECIMAL` (defaulting `NULL` or invalid text to `0`).
   20: Dynamically addresses or creates field `totals.<curr>` using `{curr}`, defaulting an uninitialized bucket to `0` via `COALESCE` before adding `amt` and rounding to 2 decimals.
   21: Moves cursor `t` to the next transaction item in the array.
   22: Ends the `WHILE` loop.
   24: Returns `TRUE` to emit the grouped totals JSON object downstream.
   25: Ends `Main()`.
   26: Ends the `Compute` module.
   ```
   > Note: On the first record for each currency, `totalsRef.{curr}` evaluates to `NULL`, so `COALESCE(totalsRef.{curr}, 0)` safely starts the running sum at `0`.
3. Verify the grouped `JSON` output object.
   ```json
   {
     "totals": {
       "EGP": 200.50,
       "USD": 40.00
     }
   }
   ```

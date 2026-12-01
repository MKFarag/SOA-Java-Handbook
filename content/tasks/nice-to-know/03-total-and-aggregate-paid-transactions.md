---
topic: Nice to know
linkDomain: ACE & MQ
title: Total and Aggregate Paid Transactions
---

1. Receive the incoming `JSON` payload containing an `items` transaction array.
   ```json
   {
     "items": [
       { "status": "PAID",    "amount": 150.75 },
       { "status": "PAID",    "amount": 200.00 },
       { "status": "PENDING", "amount": 90.00 }
     ]
   }
   ```
2. In a `Compute` node, declare `DECIMAL` accumulators and iterate over `InputRoot.JSON.Data.items.Item[1]` with `REFERENCE` and `MOVE NEXTSIBLING` to calculate `count`, `paidTotal` (only for `PAID` entries), and `maxAmount`.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE total  DECIMAL 0;
           DECLARE maxAmt DECIMAL 0;
           DECLARE cnt    INTEGER 0;
           DECLARE amt    DECIMAL 0;
           DECLARE t      REFERENCE TO InputRoot.JSON.Data.items.Item[1];

           WHILE LASTMOVE(t) DO
               SET cnt = cnt + 1;
               SET amt = CAST(COALESCE(t.amount, 0) AS DECIMAL DEFAULT 0);

               IF t.status = 'PAID' THEN
                   SET total = total + amt;
               END IF;

               IF amt > maxAmt THEN
                   SET maxAmt = amt;
               END IF;

               MOVE t NEXTSIBLING;
           END WHILE;

           SET OutputRoot.JSON.Data.count     = cnt;
           SET OutputRoot.JSON.Data.paidTotal = ROUND(total, 2);
           SET OutputRoot.JSON.Data.maxAmount = ROUND(maxAmt, 2);

           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing this aggregation module.
   3: Defines the ESQL `Compute` module attached to the aggregation node.
   4: Declares the `Main()` entry point returning `BOOLEAN`.
   5: Begins the function body.
   6: Copies `Properties` and incoming transport headers into `OutputRoot`.
   7: Creates a `JSON` parser domain root on `OutputRoot` for the summary payload.
   9: Declares `DECIMAL` accumulator `total` at `0` so currency summation never suffers binary float drift.
   10: Declares `DECIMAL` tracker `maxAmt` starting at `0`.
   11: Declares integer item counter `cnt` starting at `0`.
   12: Declares per-item `DECIMAL` scratch variable `amt` starting at `0`.
   13: Initializes cursor `REFERENCE` `t` on the first object inside `InputRoot.JSON.Data.items`.
   15: Loops while `t` points to a valid `Item` element in the JSON array (`LASTMOVE(t)` is `TRUE`).
   16: Increments total transaction count `cnt` regardless of payment status.
   17: Safely casts `t.amount` to `DECIMAL` (defaulting `NULL` or invalid input to `0`).
   19: Filters for transactions whose `status` equals `'PAID'`.
   20: Adds the transaction amount `amt` into the `PAID`-only `total` accumulator.
   21: Ends the `'PAID'` filter branch.
   23: Compares the current transaction `amt` against the running maximum `maxAmt`.
   24: Updates `maxAmt` whenever the current transaction exceeds it.
   25: Ends the maximum-value comparison.
   27: Moves cursor `t` to the next `Item` sibling in the JSON array.
   28: Ends the `WHILE` traversal loop.
   30: Writes total processed item count into `OutputRoot.JSON.Data.count`.
   31: Rounds accumulated `paidTotal` to 2 decimal places and writes it to JSON.
   32: Rounds `maxAmount` to 2 decimal places and writes it to JSON.
   34: Returns `TRUE` to propagate the JSON summary response downstream.
   35: Ends `Main()`.
   36: Ends the `Compute` module.
   ```
   > Note: Always use `DECIMAL` instead of `FLOAT` for monetary amounts to avoid binary rounding drift, and wrap `t.amount` with `COALESCE(..., 0)` and `DEFAULT 0` so missing fields do not break arithmetic.
3. Verify the aggregated `JSON` summary output.
   ```json
   {
     "count": 3,
     "paidTotal": 350.75,
     "maxAmount": 200.00
   }
   ```

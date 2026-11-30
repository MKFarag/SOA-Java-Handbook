---
topic: ACE & MQ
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
   > Note: Always use `DECIMAL` instead of `FLOAT` for monetary amounts to avoid binary rounding drift, and wrap `t.amount` with `COALESCE(..., 0)` and `DEFAULT 0` so missing fields do not break arithmetic.
3. Verify the aggregated `JSON` summary output.
   ```json
   {
     "count": 3,
     "paidTotal": 350.75,
     "maxAmount": 200.00
   }
   ```

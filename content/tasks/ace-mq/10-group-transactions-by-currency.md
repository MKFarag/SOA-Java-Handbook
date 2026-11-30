---
topic: ACE & MQ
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

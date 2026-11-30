---
topic: ACE & MQ
title: Mask a Card Number and Reformat Dates
---

1. Receive the incoming `JSON` payload containing `cardNumber` and a `dd/MM/yyyy` `txnDate`.
   ```json
   {
     "cardNumber": " 5123451234561234 ",
     "txnDate": "26/11/2026"
   }
   ```
2. In a `Compute` node, trim and mask the card number keeping the first 6 and last 4 digits with `LEFT`, `REPLICATE`, and `RIGHT`, parse and format `txnDate` using `CAST ... FORMAT`, and attach `CURRENT_TIMESTAMP`.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           -- 1. Mask card number (keep first 6 and last 4 digits)
           DECLARE card CHARACTER TRIM(COALESCE(InputRoot.JSON.Data.cardNumber, ''));
           DECLARE n    INTEGER   LENGTH(card);

           IF n > 10 THEN
               SET OutputRoot.JSON.Data.maskedCard =
                   LEFT(card, 6) || REPLICATE('*', n - 10) || RIGHT(card, 4);
           ELSE
               SET OutputRoot.JSON.Data.maskedCard = REPLICATE('*', n);
           END IF;

           -- 2. Parse dd/MM/yyyy into DATE, then format as ISO yyyy-MM-dd
           DECLARE d DATE CAST(InputRoot.JSON.Data.txnDate AS DATE FORMAT 'dd/MM/yyyy');
           SET OutputRoot.JSON.Data.txnDate =
               CAST(d AS CHARACTER FORMAT 'yyyy-MM-dd');

           -- 3. Add ISO timestamp (''T'' escapes literal 'T' inside ESQL string)
           SET OutputRoot.JSON.Data.processedAt =
               CAST(CURRENT_TIMESTAMP AS CHARACTER FORMAT 'yyyy-MM-dd''T''HH:mm:ss');

           RETURN TRUE;
       END;
   END MODULE;
   ```
   > Note: Guard `n > 10` before calling `REPLICATE('*', n - 10)` so short strings cannot pass a negative count, use `''T''` to escape literal `'T'` in the timestamp format, and mask sensitive card numbers before writing anything to `Environment` or trace logs.
3. Verify the masked and reformatted `JSON` output.
   ```json
   {
     "maskedCard": "512345******1234",
     "txnDate": "2026-11-26",
     "processedAt": "2026-11-26T21:30:00"
   }
   ```

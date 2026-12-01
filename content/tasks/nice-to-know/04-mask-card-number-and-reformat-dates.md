---
topic: Nice to know
linkDomain: ACE & MQ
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
   ```explain
   1: Declares the broker schema namespace containing this sanitization module.
   3: Defines the ESQL `Compute` module handling PCI card masking and date formatting.
   4: Declares the `Main()` entry point returning `BOOLEAN`.
   5: Begins the function body.
   6: Copies `Properties` and transport headers to `OutputRoot`.
   7: Attaches a `JSON` parser domain root to `OutputRoot`.
   10: Reads `cardNumber` safely via `COALESCE(..., '')` and trims leading/trailing whitespace.
   11: Stores the trimmed card length `n` so the masking math runs cleanly.
   13: Guards `n > 10` so subtracting `10` (6 prefix + 4 suffix digits) never passes a negative count to `REPLICATE`.
   14-15: Keeps the first 6 BIN digits and last 4 digits while replacing the `n - 10` middle characters with `'*'`.
   16: Fallback branch for short or invalid strings of 10 characters or fewer.
   17: Masks all `n` characters with `'*'` rather than exposing partial digits or raising a negative repeat error.
   18: Closes the masking conditional block.
   21: Parses the incoming `dd/MM/yyyy` string into a native ESQL `DATE` value `d`.
   22-23: Formats the parsed `DATE` `d` back into ISO-8601 `yyyy-MM-dd` text for `OutputRoot.JSON.Data.txnDate`.
   26-27: Formats `CURRENT_TIMESTAMP` into an ISO-like timestamp string, doubling quotes (`''T''`) to emit a literal `'T'`.
   29: Returns `TRUE` to propagate the masked JSON payload downstream.
   30: Ends `Main()`.
   31: Ends the `Compute` module.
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

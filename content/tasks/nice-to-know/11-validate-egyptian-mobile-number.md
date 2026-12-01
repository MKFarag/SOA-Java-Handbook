---
topic: Nice to know
linkDomain: ACE & MQ
title: Validate an Egyptian Mobile Number
---

1. Receive an incoming `JSON` payload containing `mobile` and validate that it has 11 numeric digits starting with `010`, `011`, `012`, or `015`.
   ```text
   "01012345678"  -> valid: true
   "01812345678"  -> throws BIP2951 ('Invalid Egyptian mobile number')
   "0101234abcd"  -> throws BIP2951 ('Invalid Egyptian mobile number')
   ```
2. In a `Compute` node, verify `LENGTH(num) = 11`, `LEFT(num, 3) IN ('010', '011', '012', '015')`, and `TRANSLATE(num, '0123456789', '') = ''`, raising `THROW USER EXCEPTION MESSAGE 2951` if invalid or returning `{"valid": true, "mobile": "..."}`.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           DECLARE num CHARACTER TRIM(COALESCE(InputRoot.JSON.Data.mobile, ''));

           DECLARE hasValidLen    BOOLEAN (LENGTH(num) = 11);
           DECLARE hasValidPrefix BOOLEAN (LEFT(num, 3) IN ('010', '011', '012', '015'));
           DECLARE isAllDigits    BOOLEAN (TRANSLATE(num, '0123456789', '') = '');

           IF NOT (hasValidLen AND hasValidPrefix AND isAllDigits) THEN
               THROW USER EXCEPTION
                   MESSAGE 2951
                   VALUES('Invalid Egyptian mobile number');
           END IF;

           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
           SET OutputRoot.JSON.Data.valid  = TRUE;
           SET OutputRoot.JSON.Data.mobile = num;
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing this validation module.
   3: Defines the ESQL `Compute` module checking Egyptian mobile formats.
   4: Declares the `Main()` entry point returning `BOOLEAN`.
   5: Opens the function body.
   6: Reads `mobile`, substitutes `''` if `NULL`, and trims surrounding whitespace into `num`.
   8: Checks rule 1: length is strictly 11 characters.
   9: Checks rule 2: the first 3 characters match one of Egypt's carrier prefixes (`010`, `011`, `012`, `015`).
   10: Checks rule 3: deletes every ASCII digit `0`–`9` via `TRANSLATE` and asserts nothing remains (rejecting letters or symbols).
   12: Rejects the payload whenever any of the three validation booleans is `FALSE`.
   13-15: Throws user exception `BIP2951` with `'Invalid Egyptian mobile number'` so an error handler can catch it.
   16: Closes the validation failure branch.
   18: Copies `Properties` and incoming headers into `OutputRoot` for valid requests.
   19: Attaches the `JSON` domain root on `OutputRoot`.
   20: Sets boolean `OutputRoot.JSON.Data.valid` to `TRUE`.
   21: Echoes the trimmed valid `mobile` number in the response JSON.
   22: Returns `TRUE` to emit the success JSON response downstream.
   23: Ends `Main()`.
   24: Ends the `Compute` module.
   ```
   > Note: `TRANSLATE(num, '0123456789', '')` removes every digit `0`–`9`; if any character remains (`<> ''`), the input contained letters or symbols.

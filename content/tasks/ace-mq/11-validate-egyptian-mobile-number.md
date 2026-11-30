---
topic: ACE & MQ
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
   > Note: `TRANSLATE(num, '0123456789', '')` removes every digit `0`–`9`; if any character remains (`<> ''`), the input contained letters or symbols.

---
topic: ACE & MQ
title: Route by Amount Using a Filter Node
---

1. Wire the `Filter` node `True` terminal to the approval queue, `False` to the standard queue, and `Unknown` to a manual-review queue.
   ```text
   {"amount": 75000} -> 'True' terminal  (approval queue)
   {"amount": 50000} -> 'False' terminal (standard queue)
   {}                -> 'Unknown' terminal
   ```
2. Implement `CREATE FILTER MODULE` reading `Root.JSON.Data.amount` and returning `TRUE` when strictly greater than `50000`, `FALSE` when `<= 50000`, and `UNKNOWN` when `amount` is missing or non-numeric.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE FILTER MODULE <FilterModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           IF Root.JSON.Data.amount IS NULL THEN
               RETURN UNKNOWN;
           END IF;

           DECLARE amt DECIMAL CAST(Root.JSON.Data.amount AS DECIMAL DEFAULT NULL);
           IF amt IS NULL THEN
               RETURN UNKNOWN;
           ELSEIF amt > 50000 THEN
               RETURN TRUE;
           ELSE
               RETURN FALSE;
           END IF;
       END;
   END MODULE;
   ```
   > Note: Inside a `Filter` node, the incoming tree is named `Root` (never `InputRoot`), and `Filter` modules cannot construct `OutputRoot` or modify the message body.

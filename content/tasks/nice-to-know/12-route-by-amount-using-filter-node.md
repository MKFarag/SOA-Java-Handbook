---
topic: Nice to know
linkDomain: ACE & MQ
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
   ```explain
   1: Declares the broker schema namespace containing this `Filter` module.
   3: Defines a `CREATE FILTER MODULE` (which routes unmodified messages without constructing `OutputRoot`).
   4: Entry-point `Main()` function returning three-valued ESQL `BOOLEAN` (`TRUE`, `FALSE`, or `UNKNOWN`).
   5: Begins the filter evaluation logic.
   6: Inspects `Root.JSON.Data.amount` (`Filter` nodes use `Root`, not `InputRoot`) to detect missing or `NULL` values.
   7: Routes messages lacking an `amount` field to the `Unknown` terminal for manual review.
   8: Closes the missing-field check.
   10: Attempts to parse `amount` as `DECIMAL`, returning `NULL` cleanly instead of throwing a cast error if non-numeric.
   11: Checks whether casting failed (`amt IS NULL`).
   12: Routes non-numeric `amount` values to the `Unknown` terminal.
   13: Checks whether the numeric amount strictly exceeds `50000`.
   14: Routes high-value messages (`> 50000`) to the `True` (approval) terminal.
   15: Fallback branch for valid numeric amounts `<= 50000`.
   16: Routes standard-amount messages (`<= 50000`) to the `False` (standard) terminal.
   17: Ends the amount routing conditional.
   18: Ends `Main()`.
   19: Ends the `Filter` module.
   ```
   > Note: Inside a `Filter` node, the incoming tree is named `Root` (never `InputRoot`), and `Filter` modules cannot construct `OutputRoot` or modify the message body.

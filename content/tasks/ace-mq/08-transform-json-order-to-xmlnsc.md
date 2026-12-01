---
topic: ACE & MQ
title: Transform a JSON Order to XMLNSC
---

1. Receive the incoming `JSON` order message containing `orderId`, `customer`, and an `items` array with `sku`, `qty`, and `price`.
   ```json
   {
     "orderId": "ORD-9",
     "customer": "Mona",
     "items": [
       { "sku": "A1", "qty": 2, "price": 15.50 },
       { "sku": "B2", "qty": 1, "price": 9.95 }
     ]
   }
   ```
2. In a `Compute` node, copy headers, set `ContentType` to `'application/xml'`, create `DOMAIN('XMLNSC')`, build `<Order id="...">` with `(XMLNSC.Attribute)id`, append `<Lines><Line>` children via `CREATE LASTCHILD ... AS`, and compute the rounded `DECIMAL` `<Total>`.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           SET OutputRoot.Properties.ContentType = 'application/xml';

           DECLARE outOrder REFERENCE TO OutputRoot;
           DECLARE linesRef REFERENCE TO OutputRoot;
           DECLARE lineRef  REFERENCE TO OutputRoot;
           DECLARE inOrder  REFERENCE TO InputRoot.JSON.Data;
           DECLARE total    DECIMAL 0;

           CREATE LASTCHILD OF OutputRoot DOMAIN('XMLNSC');
           CREATE LASTCHILD OF OutputRoot.XMLNSC AS outOrder NAME 'Order';

           SET outOrder.(XMLNSC.Attribute)id = COALESCE(inOrder.orderId, 'UNKNOWN');
           SET outOrder.Customer             = COALESCE(inOrder.customer, 'Guest');

           CREATE LASTCHILD OF outOrder AS linesRef NAME 'Lines';

           FOR item AS inOrder.items.Item[] DO
               CREATE LASTCHILD OF linesRef AS lineRef NAME 'Line';
               SET lineRef.Sku   = item.sku;
               SET lineRef.Qty   = item.qty;
               SET lineRef.Price = item.price;

               SET total = total + (
                   CAST(COALESCE(item.qty, 0)   AS DECIMAL DEFAULT 0) *
                   CAST(COALESCE(item.price, 0) AS DECIMAL DEFAULT 0)
               );
           END FOR;

           SET outOrder.Total = ROUND(total, 2);
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing this transformation module.
   3: Defines the ESQL `Compute` module converting JSON input to XMLNSC output.
   4: Declares the `Main()` entry point returning `BOOLEAN`.
   5: Begins the function body.
   6: Copies `Properties` and transport headers (e.g., `MQMD` or `HTTPInputHeader`) to `OutputRoot`.
   7: Overrides `Properties.ContentType` to `'application/xml'` so HTTP/MQ consumers identify the XML payload.
   9: Declares placeholder `REFERENCE` `outOrder` (ESQL requires references to be initialized at declaration before `CREATE ... AS` rebinds them).
   10: Declares placeholder `REFERENCE` `linesRef` for the `<Lines>` wrapper element.
   11: Declares placeholder `REFERENCE` `lineRef` for each `<Line>` element created inside the loop.
   12: Points cursor `inOrder` directly at the incoming `InputRoot.JSON.Data` root object.
   13: Initializes an exact `DECIMAL` accumulator `total` at `0` to avoid floating-point money drift.
   15: Creates the `XMLNSC` parser domain root at the end of `OutputRoot`.
   16: Creates the root `<Order>` XML element inside `OutputRoot.XMLNSC` and binds `outOrder` to it via `AS`.
   18: Writes XML attribute `id="..."` on `<Order>`, falling back to `'UNKNOWN'` if `orderId` is missing.
   19: Creates child element `<Customer>` on `<Order>`, defaulting missing names to `'Guest'`.
   21: Appends `<Lines>` inside `<Order>` and binds `linesRef` to it for appending line-item children.
   23: Loops through every item object in the JSON array `items.Item[]` using cursor `item`.
   24: Creates a new `<Line>` child inside `<Lines>` and rebinds `lineRef` to that newly appended node.
   25: Writes child `<Sku>` from `item.sku` under the current `<Line>`.
   26: Writes child `<Qty>` from `item.qty` under the current `<Line>`.
   27: Writes child `<Price>` from `item.price` under the current `<Line>`.
   29-32: Casts both `item.qty` and `item.price` cleanly to `DECIMAL` (defaulting `NULL`/invalid values to `0`), multiplies them, and adds the line subtotal to `total`.
   33: Closes the `FOR` loop over JSON order items.
   35: Rounds the final `DECIMAL` total to 2 decimal places and writes it into `<Total>`.
   36: Returns `TRUE` to emit the complete `XMLNSC` message downstream.
   37: Ends `Main()`.
   38: Ends the `Compute` module.
   ```
   > Note: Declare `REFERENCE` placeholders at the top of `Main()` before rebinding them with `CREATE LASTCHILD ... AS`, and cast `qty` and `price` safely with `COALESCE(..., 0)` + `DEFAULT 0` before multiplying.
3. Verify the generated `XMLNSC` output message.
   ```xml
   <Order id="ORD-9">
     <Customer>Mona</Customer>
     <Lines>
       <Line>
         <Sku>A1</Sku>
         <Qty>2</Qty>
         <Price>15.5</Price>
       </Line>
       <Line>
         <Sku>B2</Sku>
         <Qty>1</Qty>
         <Price>9.95</Price>
       </Line>
     </Lines>
     <Total>40.95</Total>
   </Order>
   ```

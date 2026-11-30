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

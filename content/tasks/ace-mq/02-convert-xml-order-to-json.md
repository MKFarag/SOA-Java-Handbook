---
topic: ACE & MQ
title: Convert an XML Order to JSON
---

1. Receive the incoming `XMLNSC` order message containing an `id` XML attribute and repeating `Item` elements.
   ```xml
   <Order id="A1">
     <Customer>Mona</Customer>
     <Item><Sku>X1</Sku><Qty>2</Qty></Item>
     <Item><Sku>Y2</Sku><Qty>5</Qty></Item>
   </Order>
   ```
2. In a `Compute` node (`Compute mode` = `Message`), create the `JSON` output domain, read `(XMLNSC.Attribute)id`, create a `JSON.Array` for `items`, and loop through `Item` nodes using `REFERENCE` and `MOVE NEXTSIBLING REPEAT TYPE NAME`.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE o REFERENCE TO InputRoot.XMLNSC.Order;
           SET OutputRoot.JSON.Data.orderId  = o.(XMLNSC.Attribute)id;
           SET OutputRoot.JSON.Data.customer = o.Customer;

           CREATE FIELD OutputRoot.JSON.Data.items
               IDENTITY (JSON.Array)items;

           DECLARE i INTEGER 1;
           DECLARE r REFERENCE TO o.Item[1];

           WHILE LASTMOVE(r) DO
               SET OutputRoot.JSON.Data.items.Item[i].sku = r.Sku;
               SET OutputRoot.JSON.Data.items.Item[i].qty = CAST(r.Qty AS INTEGER);
               SET i = i + 1;
               MOVE r NEXTSIBLING REPEAT TYPE NAME;
           END WHILE;

           RETURN TRUE;
       END;
   END MODULE;
   ```
   > Note: Wrap `r.Qty` in `CAST(r.Qty AS INTEGER)` so `JSON` outputs a number instead of text, and use `IDENTITY (JSON.Array)items` so `items` always serializes as `[...]` even with zero or one item.
3. Verify the resulting `JSON` payload.
   ```json
   {
     "orderId": "A1",
     "customer": "Mona",
     "items": [
       { "sku": "X1", "qty": 2 },
       { "sku": "Y2", "qty": 5 }
     ]
   }
   ```

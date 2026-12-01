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
   ```explain
   1: Declares the broker schema namespace that organizes this ESQL file inside the ACE application.
   3: Defines the ESQL `Compute` module bound to the flow's `Compute` node.
   4: Declares the `Main` entry-point function returning `BOOLEAN` to control whether `OutputRoot` propagates downstream.
   5: Begins the executable body of `Main()`.
   6: Copies message metadata (CCSID, Encoding, ContentType) from `InputRoot.Properties` into `OutputRoot.Properties`.
   7: Appends a `JSON` parser domain root at the end of `OutputRoot` so ACE serializes `OutputRoot.JSON.Data` as JSON.
   9: Binds a cursor `REFERENCE` `o` to `InputRoot.XMLNSC.Order` to avoid repeating long path lookups.
   10: Reads XML attribute `id` from `<Order id="...">` using `(XMLNSC.Attribute)` and writes it to `orderId`.
   11: Copies the `<Customer>` child element text value into `OutputRoot.JSON.Data.customer`.
   13-14: Uses `IDENTITY (JSON.Array)items` so `items` always serializes as a JSON `[...]` array even with zero or one element.
   16: Initializes a `1`-based counter `i` because ESQL arrays and lists start at index `1`.
   17: Moves a second `REFERENCE` cursor `r` onto the first `<Item>` child element inside `<Order>`.
   19: Loops while the previous cursor move succeeded (`LASTMOVE(r)` returns `TRUE`).
   20: Copies the current item's `<Sku>` value to `items.Item[i].sku`.
   21: Casts `<Qty>` text to `INTEGER` so JSON outputs a numeric `2` instead of a quoted string `"2"`.
   22: Increments the output JSON array index `i` by `1`.
   23: Advances `r` strictly to the next sibling element sharing the same name and type (`Item`).
   24: Ends the `WHILE` iteration loop.
   26: Returns `TRUE` so ACE propagates the constructed `OutputRoot` JSON tree to the `Out` terminal.
   27: Ends the `Main` function body.
   28: Ends the `Compute` module block.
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

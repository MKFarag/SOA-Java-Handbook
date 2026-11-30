---
topic: ACE & MQ
title: Split a Batch and Route Each Record
---

1. Wire two output terminals on the `Compute` node: `Out` for standard records and `Out1` for `VIP` records.
2. Receive the incoming `JSON` batch message containing a `records` array.
   ```json
   {
     "records": [
       { "id": "C1", "name": "Mona", "segment": "VIP" },
       { "id": "C2", "name": "Omar", "segment": "RETAIL" },
       { "id": "C3", "name": "Sara", "segment": "VIP" }
     ]
   }
   ```
3. In the `Compute` module, loop with `FOR rec AS InputRoot.JSON.Data.records.Item[] DO`, build `Properties` and `DOMAIN('JSON')` inside the loop, route each record using `PROPAGATE TO TERMINAL`, and end `Main()` with `RETURN FALSE;`.
   ```esql
   BROKER SCHEMA <SchemaName>

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           FOR rec AS InputRoot.JSON.Data.records.Item[] DO
               SET OutputRoot.Properties = InputRoot.Properties;
               CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
               SET OutputRoot.JSON.Data = rec;

               IF rec.segment = 'VIP' THEN
                   PROPAGATE TO TERMINAL 'out1';
               ELSE
                   PROPAGATE TO TERMINAL 'out';
               END IF;
           END FOR;

           RETURN FALSE; -- already sent everything
       END;
   END MODULE;
   ```
   > Note: Rebuild `OutputRoot.Properties` and `DOMAIN('JSON')` inside the `FOR` loop because `PROPAGATE` clears `OutputRoot` (`DELETE DEFAULT`) after every message (use `CALL CopyMessageHeaders();` instead if downstream MQ nodes need `MQMD`), and end with `RETURN FALSE;` so ACE does not emit an extra empty message.
4. Verify the individual messages emitted to terminals `out1` and `out`.
   ```text
   Terminal 'out1' receives 2 separate messages:
     Message 1: {"id":"C1","name":"Mona","segment":"VIP"}
     Message 2: {"id":"C3","name":"Sara","segment":"VIP"}

   Terminal 'out' receives 1 separate message:
     Message 1: {"id":"C2","name":"Omar","segment":"RETAIL"}
   ```

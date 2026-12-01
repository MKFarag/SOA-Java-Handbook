---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 4: Adding Flow Control to a Message Flow Application"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 4, pp. 76-101
---

> Add a `Route` node to `RouteFlow.msgflow` (`RoutingApp_PI.zip`) to route XML `<store-number>` records to `STOREA` (`<= 1000`), `STOREB` (`1001..5000`), or `STOREC` (`> 5000`).

1. In the ACE Console, run `CreateQueues.mqsc` on `ACEQM` to define `DLQ`, `STORES.IN`, `FAILURE`, `STOREA`, `STOREB`, and `STOREC`:
   ```bash
   runmqsc ACEQM < C:\labfiles\Lab04-Routing\CreateQueues.mqsc
   ```
   ![MQSC queue creation output for Exercise 4 queues](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-1.png)

2. Prepare `ACEQM` for Flow Exerciser client connections: in MQ Explorer, open `ACEQM > Properties > Extended` and clear `Connection authentication`, then run `runmqsc ACEQM` to add the `JAVA.CHANNEL` user map rule and refresh security:
   ```bash
   runmqsc ACEQM
   SET CHLAUTH('JAVA.CHANNEL') TYPE(USERMAP) CLNTUSER('mquser') USERSRC(MAP) MCAUSER('mquser') ACTION(ADD)
   refresh security type(connauth)
   end
   ```
   ![Clearing Connection authentication under ACEQM Extended Properties](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-2.png)
   ![CHLAUTH USERMAP rule added and security refreshed in runmqsc](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-2-2.png)

3. Open ACE Toolkit in `C:\Workspace\Lab04` (ensure `ACENODE1 > server1` is started), import `C:\labfiles\Lab04-Routing\RoutingApp_PI.zip`, and open `RouteFlow.msgflow`.

4. Update `MQ Connection > Destination queue manager name` from `IIBQM` to `ACEQM` on every MQ node in the flow (`STORES`, `FAILURE`, `STOREA`, `STOREB`, `STOREC`):
   ![Updating Destination queue manager name to ACEQM](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-4.png)

5. From the Routing palette drawer, add a `Route` node between `STORES` and the store output nodes. Right-click `Route -> Add Output Terminal` three times to create `StoresA`, `StoresB`, and `StoresC`:
   ![Adding Route node and custom output terminals StoresA, StoresB, StoresC](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-5.png)

6. On the `Route` node `Basic > Filter table`, click Add -> Edit to open the XPath Expression Builder, click Add Data Type, and select `inputrec` from `StoreProducts.xsd` (`XMLNSC` domain):
   ![XPath Expression Builder Add Data Type selection](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-6.png)
   ![StoreProducts.xsd inputrec added to XPath Data Types](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-6-2.png)

7. Define all three filter expressions in the `Route` `Filter table` mapping `<store-number>` ranges to each terminal:
   ```text
   $Root/XMLNSC/inputrec/store-number<=1000                                             -> StoresA
   $Root/XMLNSC/inputrec/store-number>1000 and $Root/XMLNSC/inputrec/store-number<=5000 -> StoresB
   $Root/XMLNSC/inputrec/store-number>5000                                              -> StoresC
   ```
   ![Route Filter table showing all three XPath routing conditions](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-7.png)

8. Wire `STORES.Out -> Route.In`, `Route.StoresA -> STOREA.In`, `Route.StoresB -> STOREB.In`, and `Route.StoresC -> STOREC.In`, verify the connections in Outline, and save (`Ctrl+S`):
   ![Completed RouteFlow wiring and Outline check](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-8.png)

9. Click Start Recording (Flow Exerciser -> `server1`), send each test XML payload from `C:\labfiles\Lab04-Routing\data` (`Stores201.xml`, `Stores4444.xml`, `Stores7777.xml`), and verify each message highlights its matching `STOREA`, `STOREB`, or `STOREC` path:
   ![Flow Exerciser Send Message importing Stores201.xml](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-9.png)
   ![Green execution trace highlighting the matching Route output path](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-9-2.png)

10. Return to edit mode and test real MQ queue delivery (since Flow Exerciser stubs output nodes) by sending the XML payloads with `amqsput` and verifying queue depths in MQ Explorer:
    ```bash
    amqsput STORES.IN ACEQM < C:\labfiles\Lab04-Routing\data\Stores201.xml
    amqsput STORES.IN ACEQM < C:\labfiles\Lab04-Routing\data\Stores4444.xml
    amqsput STORES.IN ACEQM < C:\labfiles\Lab04-Routing\data\Stores7777.xml
    ```
    ![MQ Explorer confirming routed messages in STOREA, STOREB, and STOREC](./images/19-exercise-4-adding-flow-control-to-a-message-flow-application-step-10.png)

> Note: Inside Flow Exerciser, output nodes (`STOREA`/`STOREB`/`STOREC`) are simulated in trace mode rather than written to physical MQ queues; run `amqsput` after exiting recording mode to verify actual MQ queue depths.

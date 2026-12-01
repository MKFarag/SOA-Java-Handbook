---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 3: Connecting to IBM MQ"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 3, pp. 49-75
---

> Share workload across two integration nodes (`ACENODE1` / `server1` -> `MQTOP.OUT1` and `ACENODE2` / `server2` -> `MQTOP.OUT2`) reading from the same queue `MQTOP.IN` on queue manager `ACEQM`.

1. Open IBM MQ Explorer and create queue manager `ACEQM` (`QM_ACEQM` wizard): specify `DLQ` as the Dead-letter queue, configure the TCP listener on port `1414`, and start `ACEQM`:
   ![Create Queue Manager wizard for ACEQM with Dead-letter queue DLQ](./images/18-exercise-3-connecting-to-ibm-mq-step-1.png)
   ![Create Queue Manager listener port 1414](./images/18-exercise-3-connecting-to-ibm-mq-step-1-2.png)

2. Under `ACEQM > Queues`, create 4 Local queues: `DLQ`, `MQTOP.IN`, `MQTOP.OUT1`, and `MQTOP.OUT2`:
   ![Local queues DLQ, MQTOP.IN, MQTOP.OUT1, MQTOP.OUT2 created in MQ Explorer](./images/18-exercise-3-connecting-to-ibm-mq-step-2.png)

3. In the ACE Console, create `ACENODE1` and `ACENODE2` associated with `ACEQM` (Web UI ports `4414` and `4415`), then open ACE Toolkit in `C:\Workspace\Lab03` and start both integration nodes:
   ```bash
   mqsicreatebroker ACENODE1 -i aceadmin -a passw0rd -q ACEQM
   mqsicreatebroker ACENODE2 -i aceadmin -a passw0rd -q ACEQM
   ```
   ![ACENODE1 and ACENODE2 created and started in Integration Explorer](./images/18-exercise-3-connecting-to-ibm-mq-step-3.png)

4. Under Integration Explorer, verify `server1` exists on `ACENODE1` and create `server2` on `ACENODE2`:
   ![Integration servers server1 on ACENODE1 and server2 on ACENODE2](./images/18-exercise-3-connecting-to-ibm-mq-step-4.png)

5. Create a new Application `MQTOP` and Message Flow `MQTOPFlow`. Drag an `MQInput` node (`ACEQM_MQTOP.IN`) and an `MQOutput` node (`ACEQM_MQTOP.OUT`) onto the canvas and wire `Out -> In`.

6. Configure `ACEQM_MQTOP.IN` (`Basic > Queue name`: `MQTOP.IN`, `MQ Connection > Connection`: `Local queue manager`, `Destination queue manager name`: `ACEQM`) and `ACEQM_MQTOP.OUT` (`Queue name`: `MQTOP.OUT1`, `Local queue manager`, `ACEQM`), then save (`Ctrl+S`):
   ![MQInput Basic Queue name MQTOP.IN](./images/18-exercise-3-connecting-to-ibm-mq-step-6.png)
   ![MQ Connection set to Local queue manager ACEQM](./images/18-exercise-3-connecting-to-ibm-mq-step-6-2.png)

7. Click Start Recording (select `ACENODE1 > server1`). In MQ Explorer, right-click `MQTOP.IN -> Put Test Message...`, send one test message, verify `MQTOP.OUT1` depth increases to `1`, and click View path in ACE Toolkit:
   ![Put Test Message into MQTOP.IN in MQ Explorer](./images/18-exercise-3-connecting-to-ibm-mq-step-7.png)
   ![Flow Exerciser View path confirmation](./images/18-exercise-3-connecting-to-ibm-mq-step-7-2.png)

8. Click Return flow to edit mode (keeping `MQTOP` deployed on `server1`), feed 15 messages into `MQTOP.IN` with `amqsput`, verify `MQTOP.OUT1` reaches depth `16`, then right-click `MQTOP.OUT1 -> Clear Messages...` (`MQGET API calls`) to reset both output queues to `0`:
   ```bash
   amqsput MQTOP.IN ACEQM < C:\labfiles\Lab03-MQ\data.txt
   ```
   ![amqsput feeding 15 messages from data.txt to MQTOP.IN](./images/18-exercise-3-connecting-to-ibm-mq-step-8.png)
   ![MQTOP.OUT1 queue depth showing 16 processed messages](./images/18-exercise-3-connecting-to-ibm-mq-step-8-2.png)

9. Expand `Independent Resources > TestModeBarFiles > MQTOPproject.TestMode.bar`, open its Manage tab, change `ACEQM_MQTOP.OUT` `Queue name` override from `MQTOP.OUT1` to `MQTOP.OUT2`, save the BAR file, and drag-deploy it onto `ACENODE2 > server2`:
   ![BAR Manage tab overriding ACEQM_MQTOP.OUT Queue name to MQTOP.OUT2](./images/18-exercise-3-connecting-to-ibm-mq-step-9.png)
   ![Modified BAR file deployed onto ACENODE2 server2](./images/18-exercise-3-connecting-to-ibm-mq-step-9-2.png)

10. Run `amqsput MQTOP.IN ACEQM < C:\labfiles\Lab03-MQ\data.txt` again while both `server1` and `server2` listen on `MQTOP.IN`. Refresh Queues in MQ Explorer and browse `MQTOP.OUT1` and `MQTOP.OUT2` to verify workload sharing (`7` + `8` = `15` unique messages with zero duplicates):
    ![MQTOP.OUT1 and MQTOP.OUT2 splitting the 15 messages across both nodes](./images/18-exercise-3-connecting-to-ibm-mq-step-10.png)
    ![Browsing unique messages inside MQTOP.OUT1 and MQTOP.OUT2](./images/18-exercise-3-connecting-to-ibm-mq-step-10-2.png)

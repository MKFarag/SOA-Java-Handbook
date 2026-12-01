---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 9: Referencing a Database in a Map"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 9, pp. 199-241
---

> Store incoming COBOL complaints in DB2 (`MSGSTORE`) via a `Database` node, enrich the mapped XML reply with a `DB2` `SELECT` query (`SAMPLE`), and configure a JDBC Providers policy (`DefaultPolicies`).

1. Run `C:\labfiles\Lab09-DBMap\CreateQueues.mqsc` on `ACEQM` (`COMPLAINT_IN`, `COMPLAINT_FAILURE`, `COMPLAINT_OUT`, `DLQ`), open ACE Toolkit in `C:\Workspace\Lab09` (with `ACENODE1 > server1` running), and import `C:\labfiles\Lab09-DBMap\DB_StartingApp_PI.zip` (`RouteComplaint` application with `DB.msgflow`).

2. Create Shared Library `ComplaintDataModels`, import COBOL copybook `C:\labfiles\Lab09-DBMap\data\COMPLAINT_IN.cpy` (`CUSTOMER-COMPLAINT` -> `COMPLAINT_IN.xsd`) and XML schema `C:\labfiles\Lab09-DBMap\data\COMPLAINT_OUT.xsd`, then right-click `RouteComplaint -> Manage Library references` and check `ComplaintDataModels`:
   ![Import COBOL Copybook wizard for COMPLAINT_IN.cpy](./images/24-exercise-9-referencing-a-database-in-a-map-step-2.png)
   ![Linking Shared Library ComplaintDataModels to RouteComplaint](./images/24-exercise-9-referencing-a-database-in-a-map-step-2-2.png)

3. Switch to Data view or create Data Design Project `DB_DATA_PROJECT`, connect to both local DB2 databases (`SAMPLE` and `MSGSTORE`, JDBC port `50000`, User `Administrator` / Password `passw0rd`, Schema `ADMINISTRATOR`), discover their table definitions, then right-click `RouteComplaint -> Manage included projects` and include `DB_DATA_PROJECT`:
   ![DB2 connection parameters for JDBC discovery on port 50000](./images/24-exercise-9-referencing-a-database-in-a-map-step-3.png)
   ![Manage included projects linking DB_DATA_PROJECT to RouteComplaint](./images/24-exercise-9-referencing-a-database-in-a-map-step-3-2.png)

4. Open `DB.msgflow`: set `COMPLAINT_IN` Input Message Parsing to `DFDL` (`{}:CUSTOMERCOMPLAINT`) and all MQ nodes to QMGR `ACEQM`. Wire `COMPLAINT_IN.Out -> Database Store Msg -> Map to Complaint_Out -> COMPLAINT_OUT.In`, and configure `Database Store Msg` (`Data source` = `MSGSTORE`) with its ESQL insert statement:
   ```esql
   INSERT INTO Database.ADMINISTRATOR.COMPLAIN(MSGID, RECEIVED, MESSAGE)
   VALUES (Root.MQMD.MsgId, CURRENT_TIMESTAMP, ASBITSTREAM(Root));
   ```
   ```explain
   1-2: Logs each inbound message into MSGSTORE using its MQ MsgId, current timestamp, and serialized binary bitstream.
   ```
   ![DB.msgflow wired through Database Store Msg and Map to Complaint_Out](./images/24-exercise-9-referencing-a-database-in-a-map-step-4.jpg)
   ![COMPLAINT_IN Input Message Parsing set to DFDL CUSTOMERCOMPLAINT](./images/24-exercise-9-referencing-a-database-in-a-map-step-4-2.png)
   ![Database Store Msg Data source MSGSTORE configuration](./images/24-exercise-9-referencing-a-database-in-a-map-step-4-3.png)

5. Double-click `Map to Complaint_Out` to create the `.map` (`Input`: `CUSTOMERCOMPLAINT {}` from `ComplaintDataModels`, `Output`: `Complaint_Out {}`), click Auto Map (`Similarity` threshold `60%`, deselect `Accounts/Account/Type` and `Admin/Text`), and manually wire `COMPLAINT/C_REF -> Complaint/Reference`:
   ![Map creation inputs and outputs selecting CUSTOMERCOMPLAINT and Complaint_Out](./images/24-exercise-9-referencing-a-database-in-a-map-step-5.png)
   ![Auto Map wizard matching similar elements between schemas](./images/24-exercise-9-referencing-a-database-in-a-map-step-5-2.png)

6. Click Select rows from a database on the map toolbar, choose `SAMPLE > ADMINISTRATOR.EMPLOYEE` columns `FIRSTNME`, `LASTNAME`, and `PHONENO` with `SQL where clause` = `EMPLOYEE.WORKDEPT = 'C01' AND EMPLOYEE.JOB = 'MANAGER'`, wire `Select -> Complaint_Out.Admin`, map `FIRSTNME`/`LASTNAME`/`PHONENO` inside the nested map (`FirstName`, `LastName`, `Phone`), and apply Quick Fix > Set cardinality to first index, then save:
   ![Nested Map mapping DB2 Select columns into Manager element](./images/24-exercise-9-referencing-a-database-in-a-map-step-6.png)
   ![Modify Database Select query selecting C01 MANAGER details](./images/24-exercise-9-referencing-a-database-in-a-map-step-6-2.png)

7. Verify the ODBC DSN for `MSGSTORE` in the ACE Console (`mqsicvp`), confirming `Connection established`:
   ```bash
   mqsicvp -n MSGSTORE -u Administrator -p passw0rd
   ```
   ![mqsicvp output verifying ODBC connectivity to MSGSTORE](./images/24-exercise-9-referencing-a-database-in-a-map-step-7.png)

8. Create Policy Project `DefaultPolicies` -> JDBC Providers policy named `SAMPLE` (`Database name`: `SAMPLE`, `DB2 Universal Database`, `localhost`, port `50000`, JARs `C:\Program Files\IBM\SQLLIB\java`, `useProvidedSchemaNames`, Security identity `mydbuser`), deploy `DefaultPolicies` to `ACENODE1 > server1`, set credentials via `mqsisetdbparms`, and restart `ACENODE1`:
   ```bash
   mqsisetdbparms ACENODE1 -n jdbc::mydbuser -u Administrator -p passw0rd
   ```
   ![JDBC Providers policy SAMPLE properties in DefaultPolicies](./images/24-exercise-9-referencing-a-database-in-a-map-step-8.png)
   ![DefaultPolicies deployed onto ACENODE1 server1](./images/24-exercise-9-referencing-a-database-in-a-map-step-8-2.png)

9. Deploy Shared Library `ComplaintDataModels` to `server1` first, then start Flow Exerciser, send `C:\labfiles\Lab09-DBMap\data\Complaint_2d_cwf.txt`, and verify the output tree contains `<Manager>` (`Betty`, `Bacon`, `4891`):
   ![Flow Exerciser Recorded Message showing enriched Manager fields](./images/24-exercise-9-referencing-a-database-in-a-map-step-9.png)

10. Return Flow Exerciser to edit mode, feed `Complaint_2d_cwf.txt` via `amqsput COMPLAINT_IN ACEQM < C:\labfiles\Lab09-DBMap\data\Complaint_2d_cwf.txt` (or verify existing insert), and query DB2 CLP (`db2`) to confirm the audit row in `ADMINISTRATOR.COMPLAIN`:
    ```sql
    select * from ADMINISTRATOR.COMPLAIN
    ```
    ![DB2 CLP query confirming inserted complaint row in ADMINISTRATOR.COMPLAIN](./images/24-exercise-9-referencing-a-database-in-a-map-step-10.png)

---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 6: Processing File Data"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 6, pp. 119-131
---

> Read fixed-length 60-byte employee records from `EMPLOYEE.TXT`, parse them using an imported DFDL model (`EmployeeFile`), and write each record as a separate MQ message to `RECORDS`.

1. In the ACE Console, run `CreateQueues.mqsc` on `ACEQM` to create `RECORDS` and `DLQ`:
   ```bash
   runmqsc ACEQM < C:\labfiles\Lab06-Files\CreateQueues.mqsc
   ```
   ![runmqsc output creating RECORDS and DLQ queues](./images/21-exercise-6-processing-file-data-step-1.png)

2. Open ACE Toolkit in `C:\Workspace\Lab06` (ensure `ACENODE1 > server1` is running), create Application `FileToQueue` and Message Flow `GetEmployeeRecords`, add a `FileInput` node (`EmployeeFile`) wired to an `MQOutput` node (`EmployeeRecords`), and save:
   ![FileToQueue GetEmployeeRecords flow with FileInput and MQOutput](./images/21-exercise-6-processing-file-data-step-2.png)

3. Import `C:\labfiles\Lab06-Files\EmployeeDFDLModel.zip` via `File -> Import -> IBM Integration -> Project Interchange` (adding shared library `EmployeeFile`), then right-click `FileToQueue -> Manage Library references` and select `EmployeeFile`:
   ![Importing EmployeeDFDLModel.zip shared library](./images/21-exercise-6-processing-file-data-step-3.png)
   ![Linking EmployeeFile library reference to FileToQueue](./images/21-exercise-6-processing-file-data-step-3-2.png)

4. Configure the `EmployeeFile` (`FileInput`) node properties and save (`Ctrl+S`):
   - Basic: `Input directory` = `C:\labfiles\Lab06-Files`, `File name or pattern` = `EMPLOYEE.TXT`, `Action on successful processing` = `Move to Archive Subdirectory (mqsiarchive)`
   - Input Message Parsing: `Message domain` = `DFDL`, `Message` = `{}:Employee`
   - Records and Elements: `Record detection` = `Fixed Length`, `Length (bytes)` = `60`
   ![FileInput Basic properties for directory and archive action](./images/21-exercise-6-processing-file-data-step-4.png)
   ![FileInput Input Message Parsing set to DFDL Employee](./images/21-exercise-6-processing-file-data-step-4-2.png)
   ![FileInput Records and Elements set to Fixed Length 60 bytes](./images/21-exercise-6-processing-file-data-step-4-3.png)

5. Configure the `EmployeeRecords` (`MQOutput`) node: set `Basic > Queue name` = `RECORDS` and `MQ Connection` = `Local queue manager` -> `ACEQM`, then save:
   ![EmployeeRecords MQOutput properties for RECORDS on ACEQM](./images/21-exercise-6-processing-file-data-step-5.png)

6. Click Start Recording (Flow Exerciser -> `server1`), then copy `EMPLOYEE.TXT` from `C:\labfiles\Lab06-Files\data` into `C:\labfiles\Lab06-Files` (the file is processed and moved to `mqsiarchive`). Click View path to verify 4 parsed employee messages passed through the flow:
   ![Flow Exerciser View path displaying 4 parsed Employee records](./images/21-exercise-6-processing-file-data-step-6.png)

7. Refresh `Queues` in IBM MQ Explorer and browse `RECORDS` to verify 4 separate messages (60 bytes each, e.g., `Braden Jasmine 19791224President & CEO 01`):
   ![MQ Explorer RECORDS queue containing 4 individual 60-byte messages](./images/21-exercise-6-processing-file-data-step-7.png)

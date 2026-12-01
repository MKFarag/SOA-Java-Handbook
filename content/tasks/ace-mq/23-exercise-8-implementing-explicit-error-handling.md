---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 8: Implementing Explicit Error Handling"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 8, pp. 173-198
---

> Build a reusable `ErrorHandler_Subflow` (`Catch -> ResetContentDescriptor -> Compute -> TryCatch`) and wire it to `COMPLAINT_IN.Catch` to preserve failed messages, `ExceptionList` details, and an error counter.

1. Create the required queues (`COMPLAINT_IN`, `COMPLAINT_FAILURE`, `COMPLAINT_FALSE`, `COMPLAINT_OUT`, `ERROR_OUT`, `DLQ`) on `ACEQM`, then open ACE Toolkit in `C:\Workspace\Lab08` (with `ACENODE1 > server1` running) and import `C:\labfiles\Lab08-ErrorHandler\RouteComplaint_PI.zip`:
   ```bash
   runmqsc ACEQM < C:\labfiles\Lab08-ErrorHandler\CreateQueues.mqsc
   ```
   ![Imported MyFlow message flow from RouteComplaint_PI.zip](./images/23-exercise-8-implementing-explicit-error-handling-step-1.png)

2. Under `RouteComplaint`, create a new Subflow named `ErrorHandler_Subflow`, rename its `Input` node to `Catch`, and delete its `Output` node:
   ![ErrorHandler_Subflow with Input renamed to Catch](./images/23-exercise-8-implementing-explicit-error-handling-step-2.png)

3. Add a `ResetContentDescriptor` node renamed `Parse as BLOB`, and set `Basic > Message domain` to `BLOB` and check `Reset message domain`:
   ![ResetContentDescriptor node Parse as BLOB configured for BLOB domain](./images/23-exercise-8-implementing-explicit-error-handling-step-3.png)

4. Add a `Compute` node renamed `Capture Error` with `Basic > ESQL module` = `{default}:Capture_ExceptionList`. Inside its ESQL module, maintain `SHARED INT s_Counter` to count errors, copy headers with `CopyMessageHeaders()`, serialize the full `InputExceptionList` using `getLastExceptionDetail`, and write summary fields into `OutputRoot.MQRFH2.usr`:
   ![Compute node Capture Error mapped to {default}:Capture_ExceptionList](./images/23-exercise-8-implementing-explicit-error-handling-step-4.png)

5. Add `TryCatch` (`Try Catch`), `MQOutput` (`ERROR_OUT`, Queue `ERROR_OUT`, QMGR `ACEQM`), and `FileOutput` (`Write error to file`: Directory `C:\labfiles`, File `errorout.txt`, `Write directly to the output file`, Request Data location `$Root`), then wire `Catch -> Parse as BLOB -> Capture Error -> Try Catch` (`Try -> ERROR_OUT.In`, `Catch -> Write error to file.In`) and save:
   ![Nodes arranged inside ErrorHandler_Subflow before wiring](./images/23-exercise-8-implementing-explicit-error-handling-step-5.png)
   ![FileOutput Write error to file Basic properties for C:\labfiles\errorout.txt](./images/23-exercise-8-implementing-explicit-error-handling-step-5-2.jpg)

6. Open `MyFlow.msgflow`, update all MQ nodes (`COMPLAINT_IN`, `COMPLAINT_FAILURE`, `COMPLAINT_FALSE`, `COMPLAINT_OUT`) to QMGR `ACEQM`, right-click canvas -> `Add Subflow...` -> select `ErrorHandler_Subflow`, wire `COMPLAINT_IN.Catch -> ErrorHandler_Subflow.Catch`, and save:
   ![Adding ErrorHandler_Subflow to MyFlow.msgflow](./images/23-exercise-8-implementing-explicit-error-handling-step-6.png)

7. Test 1 (Normal Path): Start Flow Exerciser (`server1`), send `C:\labfiles\Lab08-ErrorHandler\data\Complaint.xml` (`VERSION=2`), verify the message flows to `COMPLAINT_OUT`, then return to edit mode (leaving `RouteComplaint` deployed):
   ![Flow Exerciser Send Message configured with Complaint.xml](./images/23-exercise-8-implementing-explicit-error-handling-step-7.png)

8. Test 2 (`ERROR_OUT` Error Handling): In MQ Explorer, set `COMPLAINT_OUT > Properties > General > Put messages` to `Inhibited`, put `Complaint.xml` to `COMPLAINT_IN` via RfhUtil or Flow Exerciser (`View path`), and verify rollback triggers `COMPLAINT_IN.Catch` and routes the enriched message to `ERROR_OUT`:
   ![Setting COMPLAINT_OUT Put messages to Inhibited in MQ Explorer](./images/23-exercise-8-implementing-explicit-error-handling-step-8.png)
   ![Flow Exerciser highlighting rollback path into ErrorHandler_Subflow](./images/23-exercise-8-implementing-explicit-error-handling-step-8-2.png)

9. Inspect `Environment` in Flow Exerciser or read `ERROR_OUT` in RfhUtil (`usr` tab) to verify the `ErrorHandler` counter (`<Counter>1</Counter>`), `<ErrorNumber>2667</ErrorNumber>`, and serialized `<ExceptionDump>`:
   ![Flow Exerciser Recorded Message showing ErrorHandler Environment values](./images/23-exercise-8-implementing-explicit-error-handling-step-9.png)
   ![RfhUtil usr tab displaying MQRFH2 ErrorHandler properties from ERROR_OUT](./images/23-exercise-8-implementing-explicit-error-handling-step-9-2.png)

10. Test 3 (Fallback File Logging): In MQ Explorer, set `ERROR_OUT` `Put messages` to `Inhibited` as well, send `Complaint.xml` again (forcing `TryCatch.Catch`), and inspect `C:\labfiles\errorout.txt` showing the `<ExceptionDump>`, incremented `<Counter>2</Counter>`, and original `<CUSTOMERCOMPLAINT>` payload (remember to reset both queues to `Allowed`):
    ![C:\labfiles\errorout.txt showing Counter 2, ErrorNumber 2667, and XML body](./images/23-exercise-8-implementing-explicit-error-handling-step-10.png)

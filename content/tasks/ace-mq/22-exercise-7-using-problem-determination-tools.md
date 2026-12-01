---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 7: Using Problem Determination Tools"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 7, pp. 132-172
---

> Practice ACE troubleshooting using a `Trace` node, Windows Event Viewer, `mqsichangetrace` / Web UI user trace, `mqrc`, the Message Flow Debugger, and the Test Client (`mbtest`).

1. In the ACE Console, create `COBOL_IN`, `XML_OUT`, and `DLQ` on `ACEQM`, then open ACE Toolkit in `C:\Workspace\Lab07` (with `ACENODE1 > server1` running) and import `C:\labfiles\Lab07-PDTools\ProblemDeterminationApp_PI.zip`:
   ```bash
   runmqsc ACEQM < C:\labfiles\Lab07-PDTools\CreateQueues.mqsc
   ```
   ![PD.msgflow imported with COBOL_IN, Transform_to_XML, and XML_OUT](./images/22-exercise-7-using-problem-determination-tools-step-1.png)

2. Drag a `Trace` node from the Construction drawer between `COBOL_IN` and `Transform_to_XML`, configure its `Basic` properties (`Destination` = `File`, `File Path` = `C:\labfiles\Lab07-PDTools\Trace.txt`, and `Pattern`), update both MQ nodes to use `ACEQM`, and save:
   ```text
   Trace at ${CURRENT_TIMESTAMP}
   Root=${Root}
   ```
   ![Trace node properties writing to Trace.txt](./images/22-exercise-7-using-problem-determination-tools-step-2.png)
   ![Completed flow wiring COBOL_IN -> Trace -> Transform_to_XML -> XML_OUT](./images/22-exercise-7-using-problem-determination-tools-step-2-2.png)

3. Create BAR file `PDLAB.bar`, build and save `ProblemDetermination`, deploy it onto `ACENODE1 > server1`, and confirm deployment Event `9326` in Windows Event Viewer > Application:
   ![Building PDLAB.bar with ProblemDetermination application](./images/22-exercise-7-using-problem-determination-tools-step-3.png)
   ![Windows Event Viewer Application log showing Event 9326 for PDLAB.bar](./images/22-exercise-7-using-problem-determination-tools-step-3-2.png)

4. Open RfhUtil, connect to `ACEQM` queue `COBOL_IN`, open `C:\labfiles\Lab07-PDTools\data\Complaint_cwf.txt`, click Write Q, then select `XML_OUT`, click Read Q, switch `Data Format` to `XML` on the `Data` tab to view the transformed `<CUSTOMERCOMPLAINT>` output, and inspect `C:\labfiles\Lab07-PDTools\Trace.txt`:
   ![RfhUtil configured to write Complaint_cwf.txt to COBOL_IN](./images/22-exercise-7-using-problem-determination-tools-step-4.png)
   ![Transformed XML message read from XML_OUT in RfhUtil](./images/22-exercise-7-using-problem-determination-tools-step-4-2.png)

5. Disable `Trace` node execution globally for `server1` by editing `C:\ProgramData\IBM\MQSI\components\ACENODE1\servers\server1\server.conf.yaml` (`traceNodeLevel: false`), then restart `server1` in ACE Toolkit so trace output pauses cleanly.

6. Inject a queue error for user trace testing: open `PDLAB.bar > Manage`, set `XML_OUT` `Queue name` to `INVALIDQ`, save and deploy to `server1`, enable user trace via `mqsichangetrace`, and verify `userTraceOn: true` in the ACE Web UI:
   ```bash
   mqsichangetrace ACENODE1 -u -e server1 -l debug
   ```
   ![BAR Manage tab overriding XML_OUT queue to INVALIDQ](./images/22-exercise-7-using-problem-determination-tools-step-6.png)
   ![ACE Web UI showing userTraceOn active on server1](./images/22-exercise-7-using-problem-determination-tools-step-6-2.png)

7. Put another test message to `COBOL_IN` using RfhUtil (the message rolls back and moves to `DLQ`). Open `ACENODE1.server1.userTrace.0` to inspect `BIP2666E` (`reason code 2085`), decode `2085` with `mqrc`, check Event Viewer Event `2666`, and stop user trace in the Web UI:
   ```bash
   mqrc 2085
   # Returns: 2085  0x00000825  MQRC_UNKNOWN_OBJECT_NAME
   ```
   ![ACENODE1.server1.userTrace.0 showing BIP2666E and rollback entries](./images/22-exercise-7-using-problem-determination-tools-step-7.png)
   ![Windows Event Viewer displaying Error Event 2666 for INVALIDQ](./images/22-exercise-7-using-problem-determination-tools-step-7-2.png)

8. Enable the Message Flow Debugger: set `jvmDebugPort: 2311` in `C:\ProgramData\IBM\MQSI\components\ACENODE1\servers\server1\server.conf.yaml`, restart `server1`, add breakpoints on the `COBOL_IN.Out -> Trace.In` wire and inside `Transform_to_XML.esql`, and create an IBM App Connect Enterprise Debug launch configuration (`localhost`, Port `2311`, add Message Flow Container `ProblemDetermination`):
   ![Debug configuration set to port 2311 with ProblemDetermination](./images/22-exercise-7-using-problem-determination-tools-step-8.png)

9. Write `Complaint_cwf.txt` to `COBOL_IN` via RfhUtil: ACE Toolkit switches to the Debug perspective and pauses at the breakpoint. Use Step Into / Step Over and inspect/edit fields such as `VERSION` in the Variables view:
   ![Debug perspective paused at COBOL_IN wire breakpoint](./images/22-exercise-7-using-problem-determination-tools-step-9.png)
   ![Variables view inspecting and modifying message tree fields during debug](./images/22-exercise-7-using-problem-determination-tools-step-9-2.png)

10. Click Resume so execution reaches the broken `XML_OUT` node and inspect the red `!` breakpoint showing `ExceptionList` (`2666 Failed to open queue`), then click Disconnect and remove breakpoints:
    ![Debugger ExceptionList showing error 2666 on XML_OUT](./images/22-exercise-7-using-problem-determination-tools-step-10.png)

11. Right-click `PD.msgflow -> Test Message Flow` (`ProblemDetermination.mbtest`), import `Complaint_cwf.txt`, switch Configuration to manual `PDLAB.bar` (`Change location...` -> check `Trace and debug`), click Send Message to observe `Timeout` / `MQJE001 Completion Code '2', Reason '2085'`, and click Terminate Debugger:
    ![Test Client Trace and debug deployment location setup](./images/22-exercise-7-using-problem-determination-tools-step-11.png)
    ![Test Client failure details displaying MQJE001 Reason 2085](./images/22-exercise-7-using-problem-determination-tools-step-11-2.png)

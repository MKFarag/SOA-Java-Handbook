---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 11: Creating a Runtime-Aware Message Flow"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 11, pp. 263-275
---

> Add User Defined Properties (`Subflow_Version`), promote `ERROR_OUT.Queue name` to `ErrorHandler_Subflow`, embed `$MQSI ... MQSI$` custom keywords, and verify configurable overrides in a BAR file and at runtime.

1. Open ACE Toolkit in `C:\Workspace\Lab11` (with `ACENODE1 > server1` running) and import `C:\labfiles\Lab11-UDP\RouteComplaintWithSubflow_PI.zip`, then open `RouteComplaint > Subflows > ErrorHandler_Subflow.subflow`:
   ![ErrorHandler_Subflow opened from imported RouteComplaintWithSubflow_PI.zip](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-1.png)

2. Switch to the User Defined Properties tab on `ErrorHandler_Subflow.subflow`, right-click `Basic` -> Add Property, create `Subflow_Version` with Default Value `1.0`, and save:
   ![User Defined Properties tab with Subflow_Version set to 1.0](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-2.png)

3. Return to Graph, right-click canvas -> Promote Property..., expand `ERROR_OUT > Basic`, select `Queue name`, and promote it under `ErrorHandler_Subflow > Basic` (`OK`). Verify `ERROR_OUT` now shows `Promoted to flow` at the node level:
   ![Promote Property dialog promoting ERROR_OUT Queue name to ErrorHandler_Subflow](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-3.png)
   ![ERROR_OUT node properties showing Promoted to flow indicator](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-3-2.png)

4. Open the Description properties of `ErrorHandler_Subflow` and enter two `$MQSI ... MQSI$` keyword tags in Long description, then save (`Ctrl+S`):
   ```text
   $MQSI Subflow_Author = WM668 Student MQSI$
   $MQSI Subflow_Created = October 2019 MQSI$
   ```
   ```explain
   1-2: ACE parses $MQSI Key = Value MQSI$ tokens during BAR packaging and surfaces them under deployed runtime Keywords.
   ```
   ![ErrorHandler_Subflow Long description defining MQSI keyword metadata](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-4.png)

5. Create a new BAR file `UserProperties.bar`, select `RouteComplaint` on the Prepare tab, and click Build and Save:
   ![UserProperties.bar Prepare tab building RouteComplaint](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-5.png)

6. Switch to the Manage tab, expand `RouteComplaint > MyFlow.msgflow > MyFlow > ErrorHandler_Subflow`, confirm `Subflow_Version` (`1.0`) and promoted `Queue name` (`ERROR_OUT`) are exposed (while `ERROR_OUT` inside the subflow no longer exposes `Queue name`), override `Subflow_Version` to `1.2`, and save:
   ![UserProperties.bar Manage tab exposing Subflow_Version and Queue name](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-6.png)

7. Switch back to Prepare, uncheck `Override configurable property values` so edits like `Subflow_Version = 1.2` survive future BAR rebuilds, click Build and Save, and deploy `UserProperties.bar` onto `ACENODE1 > server1`:
   ![Prepare tab unchecking Override configurable property values before rebuild](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-7.png)

8. In Integration Explorer, select `ACENODE1 > server1 > RouteComplaint > ErrorHandler_Subflow` and check the Properties view to confirm the runtime Keywords `Subflow_Author` (`WM668 Student`) and `Subflow_Created` (`October 2019`) appear on the deployed server:
   ![Deployed ErrorHandler_Subflow Properties showing custom Keywords](./images/26-exercise-11-creating-a-runtime-aware-message-flow-step-8.png)

---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 10: Transforming Data by Using the Compute and JavaCompute Nodes"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 10, pp. 242-262
---

> Implement identical message enrichment (`<ADMIN><REFERENCE>` + `<DEPT>` assignment from `<C_TYPE>`) using both ESQL in a `Compute` node and Java (`MbJavaComputeNode`) in a `JavaCompute` node.

1. Open ACE Toolkit in `C:\Workspace\Lab10` (ensure `ACENODE1 > server1` is running and `COMPLAINT_IN` / `COMPLAINT_OUT` queues exist on `ACEQM`), select New > Start from WSDL and/or XSD files, create application `RouteComplaint` importing `C:\labfiles\Lab10-Compute\Complaint.xsd`:
   ![Start from WSDL and/or XSD files wizard creating RouteComplaint](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-1.png)

2. Rename `MyFlow.msgflow` to `RouteComplaintFlow.msgflow` and configure the MQ nodes: `COMPLAINT_IN` (`MQInput`, `Queue name`: `COMPLAINT_IN`, `XMLNSC`, QMGR `ACEQM`) and `COMPLAINT_OUT` (`MQOutput`, `Queue name`: `COMPLAINT_OUT`, QMGR `ACEQM`).

3. Part 1 — Compute Node (ESQL): Add a `Compute` node named `Complaint ID and Department` between `COMPLAINT_IN` and `COMPLAINT_OUT`, wire `Out -> In -> In`, and inspect the connections in Outline:
   ![RouteComplaintFlow with Compute node wired between COMPLAINT_IN and COMPLAINT_OUT](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-3.png)

4. Double-click `Complaint ID and Department` (module `{RouteComplaint}:Complaint_ID_and_Department`) and write the ESQL transformation that calls `CopyEntireMessage()`, builds `'COM' || UUIDASCHAR` into `<ADMIN><REFERENCE>`, and maps `<C_TYPE>` using a `CASE` expression (`'Order'` -> `'B01'`, `'Delivery'` -> `'C01'`, otherwise `'E01'`):
   ```esql
   -- Reference ID and department mapping logic in ESQL
   SET OutputRoot.XMLNSC.CUSTOMERCOMPLAINT.ADMIN.REFERENCE = 'COM' || UUIDASCHAR;
   SET OutputRoot.XMLNSC.CUSTOMERCOMPLAINT.ADMIN.DEPT =
     CASE InputRoot.XMLNSC.CUSTOMERCOMPLAINT.COMPLAINT.C_TYPE
       WHEN 'Order' THEN 'B01'
       WHEN 'Delivery' THEN 'C01'
       ELSE 'E01'
     END;
   ```
   ```explain
   2: Generates a unique reference prefixed with COM using UUIDASCHAR (after CopyEntireMessage()).
   3-8: Maps C_TYPE to department code B01 (Order), C01 (Delivery), or E01 (fallback).
   ```
   ![Compute node Basic ESQL module property](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-4.png)

5. Start Flow Exerciser (`server1`), send `Complaint_Order.xml`, `Complaint_Delivery.xml`, and `Complaint_Misc.xml` from `C:\labfiles\Lab10-Compute\data`, and verify each `<ADMIN>` output (`B01`, `C01`, and `E01`), then stop recording:
   ![Flow Exerciser Recorded Message showing ADMIN REFERENCE and DEPT B01](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-5.png)

6. Part 2 — JavaCompute Node (Java): Delete (or disconnect) the `Compute` node, drag a `JavaCompute` node named `Complaint ID and Department` in its place (`RouteComplaint.ComplaintIDandDepartment`), and rewire `COMPLAINT_IN -> JavaCompute -> COMPLAINT_OUT`:
   ![JavaCompute node Basic Java class property](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-6.png)

7. Double-click the `JavaCompute` node to launch New Java Compute Node Class (`Source folder`: `RouteComplaintJava`, `Package`: `RouteComplaint`, `Name`: `ComplaintIDandDepartment`, `Superclass`: `com.ibm.broker.javacompute.MbJavaComputeNode`):
   ![New Java Compute Node Class wizard for ComplaintIDandDepartment](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-7.png)

8. Select the Modifying message class template (`new MbMessage(inMessage)` + `MbMessageAssembly`) and prepare the user code section inside `evaluate`:
   ![Generated Modifying message class template inside ComplaintIDandDepartment.java](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-8.png)

9. Add the Java logic using `UUID.randomUUID().toString()` and `outMessage.evaluateXPath(...)` to insert `ADMIN/REFERENCE` (`"COM" + ref`) and assign `ADMIN/DEPT` (`B01` for `Order`, `C01` for `Delivery`, else `E01`), apply the Quick Fix > Import 'UUID' (java.util) prompt, and save:
   ```java
   String ref = "COM" + UUID.randomUUID().toString();
   outMessage.evaluateXPath("?CUSTOMERCOMPLAINT/?ADMIN/?REFERENCE[set-value('" + ref + "')]");
   String ctype = (String) outMessage.evaluateXPath("string(/CUSTOMERCOMPLAINT/COMPLAINT/C_TYPE)");
   ```
   ```explain
   1: Creates the unique COM-prefixed complaint reference using java.util.UUID.
   2: Uses ? syntax in evaluateXPath to create missing <ADMIN>/<REFERENCE> elements and set the reference string.
   3: Extracts <C_TYPE> so the Java logic can assign B01 (Order), C01 (Delivery), or E01.
   ```
   ![Eclipse Quick Fix importing java.util.UUID in ComplaintIDandDepartment.java](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-9.png)

10. Re-test `Complaint_Order.xml`, `Complaint_Delivery.xml`, and `Complaint_Misc.xml` in Flow Exerciser (or keep both nodes side-by-side writing to `COMPLAINT_OUT` and `COMPLAINT_OUT2`) to confirm identical `<ADMIN>` output from both ESQL and Java:
    ![JavaCompute output test verifying ADMIN fields](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-10.png)
    ![Optional side-by-side flow comparing Compute and JavaCompute nodes](./images/25-exercise-10-transforming-data-by-using-the-compute-and-javacompute-nodes-step-10-2.png)

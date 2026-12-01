---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
badge: Previously Required
title: "Exercise 5: Creating a DFDL Model"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 5, pp. 102-118
---

> Previously Required Task: We were assigned to implement this exercise earlier in the course. Build a DFDL schema (`Complaint_Reply.xsd`) inside Shared Library `DFDL Models` to parse and serialize `SampleComplaintReply.txt`.

1. Inspect the sample delimited file `C:\labfiles\Lab05-DFDL\SampleComplaintReply.txt` (`|` separates body and trailer records; `+++` separates fields inside each record), then open ACE Toolkit in `C:\Workspace\Lab05` and create Shared Library `DFDL Models`:
   ```text
   Delivery+++XYZ123ABC+++My order was delivered in time, but the package was torn|C01-COM684a2da-384+++Your complaint has been received
   ```
   ![New Shared Library wizard creating DFDL Models](./images/20-exercise-5-creating-a-dfdl-model-step-1.png)

2. Right-click `DFDL Models -> New -> Message Model`, select Record-oriented text, and click Next:
   ![New Message Model dialog with Record-oriented text selected](./images/20-exercise-5-creating-a-dfdl-model-step-2.png)

3. Select Create a DFDL schema file using this wizard to guide you, name the schema `Complaint_Reply` (`Complaint_Reply.xsd`), and configure the wizard options: uncheck `The first record is a header`, keep `The last record is a trailer` checked, set Body fields = `3` (clear initiator), Trailer fields = `2` (clear initiator), record separator = `|` (`%#124;`), and uncheck `All fields have an initiator`, then click Finish:
   ![DFDL Schema wizard create guided schema options](./images/20-exercise-5-creating-a-dfdl-model-step-3.png)
   ![DFDL record, trailer, and separator configuration](./images/20-exercise-5-creating-a-dfdl-model-step-3-2.png)

4. In `Complaint_Reply.xsd`, rename the elements to match the business structure: rename `body` -> `YourComplaint` (`body_elem1` -> `Type`, `body_elem2` -> `Reference`, `body_elem3` -> `Text`) and rename `trailer` -> `Reply` (`trailer_elem1` -> `OurReference`, `trailer_elem2` -> `Text`), and set `YourComplaint` `Max Occurs` to `1`:
   ![Renamed DFDL schema elements under Complaint_Reply](./images/20-exercise-5-creating-a-dfdl-model-step-4.png)

5. Configure DFDL delimiters in the Properties view and save (`Ctrl+S`): set `Separator` on the root `sequence` (`Complaint_Reply`) to `|`, and set `Separator` on both child `sequence` elements (`YourComplaint` and `Reply`) to `+++`:
   ![Root sequence Delimiters Separator set to pipe](./images/20-exercise-5-creating-a-dfdl-model-step-5.png)
   ![Child sequences Delimiters Separator set to +++](./images/20-exercise-5-creating-a-dfdl-model-step-5-2.png)
   ![Element properties confirming Max Occurs 1 on YourComplaint](./images/20-exercise-5-creating-a-dfdl-model-step-5-3.png)

6. Click Test Parse Model in the DFDL editor toolbar, choose `C:\labfiles\Lab05-DFDL\SampleComplaintReply.txt` with Encoding `UTF-8`, switch to the DFDL Test perspective, and verify the delimiters (`+++` and `|`) highlight cleanly and the Logical Instance tree populates every element:
   ![Test Parse Model dialog with SampleComplaintReply.txt and UTF-8](./images/20-exercise-5-creating-a-dfdl-model-step-6.png)
   ![DFDL Test perspective showing highlighted delimiters and Logical Instance](./images/20-exercise-5-creating-a-dfdl-model-step-6-2.png)

7. Click Test Serialize Model, select `<From 'DFDL Test - Logical Instance View'>`, and confirm the serialized text matches the original delimited string in `SampleComplaintReply.txt`:
   ![Test Serialize Model dialog reading from Logical Instance View](./images/20-exercise-5-creating-a-dfdl-model-step-7.png)
   ![Serialized output matching the original delimited payload](./images/20-exercise-5-creating-a-dfdl-model-step-7-2.png)

---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 2: Creating a Message Flow Application"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 2, pp. 32-48
---

> Build `HTTPReplyApp` (`HTTPInput -> FileOutput -> HTTPReply`) from scratch, log requests to `c:\labfiles\httpreply.log.txt`, and manage the deployed flow via the ACE Web UI.

1. Open ACE Toolkit with workspace `C:\Workspace\Lab02` (connect to `server1` on `localhost:7600`), click `File -> New -> Application`, name it `HTTPReplyApp`, and click Finish:
   ![New Application wizard for HTTPReplyApp](./images/17-exercise-2-creating-a-message-flow-application-step-1.png)

2. Under `HTTPReplyApp`, create a new Message Flow named `HTTPReplyFlow`:
   ![New Message Flow wizard for HTTPReplyFlow](./images/17-exercise-2-creating-a-message-flow-application-step-2.png)

3. From the Palette, drag `HTTPInput` (HTTP drawer), `FileOutput` (File drawer), and `HTTPReply` (HTTP drawer) onto the canvas, wire `HTTPInput.Out -> FileOutput.In` and `FileOutput.Out -> HTTPReply.In`, then use `Align Middle` and `Distribute Horizontally` to arrange the flow cleanly:
   ![HTTP Palette drawer showing HTTPInput and HTTPReply](./images/17-exercise-2-creating-a-message-flow-application-step-3.png)
   ![Wired HTTPReplyFlow aligned horizontally](./images/17-exercise-2-creating-a-message-flow-application-step-3-2.png)

4. Select `HTTPInput`, open `Properties > Basic`, and set `Path suffix for URL` to `/test` (so the flow listens on `http://localhost:7800/test`):
   ![HTTPInput Basic properties with /test URL suffix](./images/17-exercise-2-creating-a-message-flow-application-step-4.png)

5. Select `FileOutput`, open `Properties > Basic`, set `Directory` to `c:\labfiles`, `File name or pattern` to `httpreply.log.txt`, and `Mode for writing to file` to `Write directly to the output file (append if file exists)`, then save (`Ctrl+S`):
   ![FileOutput Basic properties configured for httpreply.log.txt](./images/17-exercise-2-creating-a-message-flow-application-step-5.png)

6. Click Start Recording (Flow Exerciser) to deploy `HTTPReplyApp` to `server1`, open a web browser to `http://localhost:7800/test` to trigger the flow, and confirm `c:\labfiles\httpreply.log.txt` records the incoming HTTP request line:
   ![Browser request to http://localhost:7800/test](./images/17-exercise-2-creating-a-message-flow-application-step-6.png)
   ![HTTP request line written to c:\labfiles\httpreply.log.txt](./images/17-exercise-2-creating-a-message-flow-application-step-6-2.png)

7. Back in ACE Toolkit, click View path in the Flow Exerciser toolbar and click the envelope icons to inspect the recorded `HTTPInputMessage` headers (`X-Original-HTTP-Command`, `Host`, `Accept`), then stop recording to return to edit mode:
   ![Recorded Message tree for HTTPInput in Flow Exerciser](./images/17-exercise-2-creating-a-message-flow-application-step-7.png)

8. Right-click `server1` in Integration Explorer -> `Start Web User Interface` (`http://localhost:7600/?tab=0`), open `HTTPReplyApp > HTTPReplyFlow`, and inspect the deployed `Properties` and `Statistics` tabs:
   ![ACE Web User Interface showing HTTPReplyApp and HTTPReplyFlow](./images/17-exercise-2-creating-a-message-flow-application-step-8.png)

9. Test runtime flow control from the Web UI by stopping `HTTPReplyFlow` (confirming `http://localhost:7800/test` returns HTTP `404 Not Found` while stopped) and starting the flow again:
   ![Stopping HTTPReplyFlow from the ACE Web User Interface](./images/17-exercise-2-creating-a-message-flow-application-step-9.png)

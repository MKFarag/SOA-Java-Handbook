---
topic: ACE & MQ
section: From the PDF (Course Exercises Guide)
title: "Exercise 1: Importing and Testing a Message Flow"
reference: ACE Exercises.pdf (Course Exercises Guide WM668) — Exercise 1, pp. 8-31
---

> Flow: `HTTP Input -> Map -> HTTP Reply` (`Transformation_Map`). Lab archive: `C:\labfiles\Lab01-TestSimpleFlow\SimpleFlowWithMap_PI.zip`.

1. Open the IBM App Connect Enterprise Console and create an independent integration server working directory at `c:\aceserver`:
   ```bash
   mqsicreateworkdir c:\aceserver
   ```

2. Start the integration server (`server1`) using that working directory and verify the console reports `BIP8071I` with REST Admin port `7600` and HTTP listener port `7800` (keep this console window open):
   ```bash
   IntegrationServer --name server1 --work-dir c:\aceserver
   ```
   ![Integration Server startup output showing port 7600 and 7800](./images/16-exercise-1-importing-and-testing-a-message-flow-step-2.png)

3. Launch ACE Toolkit with workspace `C:\Workspace\Lab01`, then right-click `Integration Servers` in Integration Explorer -> `Connect to an integration server`, enter Host `localhost` and Port `7600`, and verify `server1` connects (green arrow):
   ![Connect to an integration server context menu](./images/16-exercise-1-importing-and-testing-a-message-flow-step-3.png)
   ![Connect to Integration Server dialog with localhost 7600](./images/16-exercise-1-importing-and-testing-a-message-flow-step-3-2.png)
   ![Connected server1 Properties panel in Integration Explorer](./images/16-exercise-1-importing-and-testing-a-message-flow-step-3-3.png)

4. Import the Project Interchange file via `File -> Import -> IBM Integration -> Project Interchange`, browse to `C:\labfiles\Lab01-TestSimpleFlow\SimpleFlowWithMap_PI.zip`, select all resources (`Transformation_Map` application and `Message Model` library), and click Finish:
   ![Import Project Interchange dialog for SimpleFlowWithMap_PI.zip](./images/16-exercise-1-importing-and-testing-a-message-flow-step-4.png)
   ![Imported Transformation_Map application and Message Model library](./images/16-exercise-1-importing-and-testing-a-message-flow-step-4-2.png)

5. Expand `Transformation_Map > Flows` and open `Transformation_Map.msgflow`. Click `HTTP Input` to check its `Basic > Path suffix for URL` (`/Transformation_Map`), and inspect the node list in the Outline view:
   ![HTTP Input node Path suffix for URL property](./images/16-exercise-1-importing-and-testing-a-message-flow-step-5.png)
   ![Outline view of Transformation_Map message flow](./images/16-exercise-1-importing-and-testing-a-message-flow-step-5-2.png)

6. Double-click the `Map` node (or open `Maps/Transformation_Map.map`) to review how `<SaleEnvelope>` transforms into `<SaleEnvelopeA>` (for example `OrderDate` mapped to `SaleDate` with `fn:concat`), and open `InputXMLSchema.xsd` in Detailed view to inspect element types:
   ![Graphical Data Map in Transformation_Map.map](./images/16-exercise-1-importing-and-testing-a-message-flow-step-6.png)
   ![InputXMLSchema.xsd opened in Detailed view](./images/16-exercise-1-importing-and-testing-a-message-flow-step-6-2.png)

7. Click the Start Recording (Flow Exerciser) icon in the flow editor toolbar to automatically deploy `Transformation_Map` to `server1` and put the flow into recording mode.

8. Click Send Message in the Flow Exerciser toolbar, confirm `Message1` contains the `<SaleEnvelope>` XML test message, and click Send to invoke the HTTP endpoint and verify a reply is returned:
   ![Flow Exerciser Send Message dialog with Message1 XML](./images/16-exercise-1-importing-and-testing-a-message-flow-step-8.png)

9. Inspect the highlighted green execution path on the canvas, click the blue envelope icons on each wire to compare the recorded `<SaleEnvelope>` input and `<SaleEnvelopeA>` output trees, then click Stop Recording to return to edit mode:
   ![Recorded Message dialog showing transformed XML output](./images/16-exercise-1-importing-and-testing-a-message-flow-step-9.png)

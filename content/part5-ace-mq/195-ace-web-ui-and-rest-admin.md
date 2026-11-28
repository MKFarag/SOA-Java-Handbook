---
id: topic-195
slug: ace-web-ui-and-rest-admin
topicNumber: 182
title: "Monitor and Administer Flows with ACE Web UI and REST Admin Port"
part: 'Part 5: ACE & MQ'
sectionNumber: 12
sectionTitle: 'Monitoring, Tracing & Troubleshooting'
sectionDescription: "ACE Web UI monitoring, User/Service trace capture and log formatting, BIP error codes, MQRC reason codes, and AMQERR01.LOG analysis."
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Monitor flows, deploy BARs, and toggle User Trace directly from your web browser using the built-in ACE Web UI."
object: "ACE Web UI"
action: "Monitor & Manage"
commandName: "ACE Web UI"
synonyms:
  - "ace web user interface"
  - "port 4414 7600 ace"
  - "browser dashboard ace"
  - "data flow statistics web ui"
---
# Monitor and Administer Flows with ACE Web UI and REST Admin Port

Every ACE Node and Independent Integration Server ships with a clean **browser Web UI** where you can deploy BAR files, start/stop flows, and view message throughput charts — without installing the Toolkit on that server.

![IBM App Connect Enterprise Web User Interface showing deployed flows, statistics, and controls](/images/ace/ace-web-user-interface.png)

---

## Default Browser URLs

| Setup | Default Port | Open in Browser |
| :--- | :--- | :--- |
| **Integration Node** (`<IntegrationNodeName>`) | **`4414`** | `http://localhost:4414` |
| **Independent Integration Server** | **`7600`** | `http://localhost:7600` |

*(Confirm exact port anytime in `server.conf.yaml` -> `restAdminListener.port` or `mqsireportproperties <Node> -b webadmin -o HTTPConnector -a`.)*

---

## 3 Handy Things in the Web UI

1. **Test User Trace visually:** Turn **User Trace** ON -> run test -> download formatted trace right from the browser (no `mqsireadlog` CLI needed!).
2. **Flow Statistics:** Click the **Statistics** tab on any server to see exact CPU time, average message latency, and errors per flow in real time!
3. **Drag-and-drop BAR Deploy:** Upload `.bar` packages directly into the server through the browser.

---

**Next:** [Capture, Extract, and Format ACE Trace Logs (mqsichangetrace, mqsireadlog, mqsiformatlog) →](#topic-193)

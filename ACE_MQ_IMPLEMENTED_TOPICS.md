# ACE & MQ Section — Complete Implemented Inventory

> Comprehensive index of everything currently implemented in **Part 5: ACE & MQ** (reorganized into 12 reference sections covering Topics 131–219, plus Task Log items and related **Part 6: ESQL**).

---

## 1. High-Level Status Summary

| Area | Status | Count / Details |
| :--- | :--- | :--- |
| **Curriculum Part** | Implemented | `Part 5: ACE & MQ` (Sections **1–12**, Topics **131–219**) |
| **Total Topics (Part 5)** | Implemented | **89 topics** (76 Beginner, 13 Intermediate) |
| **Task Log (Hands-On Tasks)** | Implemented | **1 task** in `content/tasks/ace-mq/` |
| **Visual Assets** | Implemented | **47 files** in `public/images/ace/` (**40** PNG screenshots + **7** SVG diagrams) |
| **Related Part 6: ESQL** | Implemented (Separate Part) | **34 topics** (Topics **220–253** across Sections **45–47**) |
| **Milestone Challenges** | Not Implemented for Part 5/6 | `src/data/challenges.ts` covers Sections **1–30** only |
| **Capstone Project** | Not Implemented for Part 5/6 | `src/data/capstoneProjects.ts` covers Parts **1–3** only |
| **Verification Script** | Implemented | [`scripts/verify-ace-mq.mjs`](scripts/verify-ace-mq.mjs) (audits all 123 topics `topic-131` to `topic-253` at 360px mobile & images) |

---

## 2. Section Breakdown (Part 5: ACE & MQ)

| Sec # | Section Title | Order Range | Count | Focus |
| :--- | :--- | :--- | :--- | :--- |
| **1** | [ACE & MQ Architecture & Environment](#section-1-ace-mq-architecture-environment) | #131–136 | 6 | Core ACE runtime hierarchy, IBM MQ vs ACE role boundaries, terminology glossary, CLI environment initialization, and startup sequence. |
| **2** | [ACE Toolkit, Applications, Libraries & Policies](#section-2-ace-toolkit-applications-libraries-policies) | #137–143 | 7 | ACE Toolkit workspace and panels, Application containers, Static vs Shared Libraries, reusable Subflows, and Policy Projects. |
| **3** | [Message Flows & Execution Model](#section-3-message-flows-execution-model) | #144–151 | 8 | Message flow structure, wiring, message lifecycle and transactions, node terminals, message domains, error handling, Flow Exerciser, and design patterns. |
| **4** | [Transformation, Routing & Flow Control Nodes](#section-4-transformation-routing-flow-control-nodes) | #152–161 | 10 | Mapping, Compute, JavaCompute, ResetContentDescriptor, Route/Filter, RouteToLabel, FlowOrder, TryCatch/Throw/Trace, and Aggregation nodes. |
| **5** | [Transport & Integration Nodes (MQ, HTTP & File)](#section-5-transport-integration-nodes-mq-http-file) | #162–170 | 9 | IBM MQ nodes (MQInput, MQOutput, MQGet, MQReply), HTTP/REST nodes (HTTPInput, HTTPReply, HTTPRequest), and File nodes (FileInput, FileOutput, FileRead). |
| **6** | [ACE–IBM MQ Connectivity](#section-6-ace-ibm-mq-connectivity) | #171–175 | 5 | Local Bindings vs Remote Client transport modes, linking Integration Nodes with -q, direct Queue Manager connections, and MQEndpoint policies. |
| **7** | [Integration Nodes & Integration Servers](#section-7-integration-nodes-integration-servers) | #176–186 | 11 | Create, start, stop, inspect, and configure Integration Nodes, Managed Integration Servers, Independent Integration Servers, and server.conf.yaml. |
| **8** | [BAR Packaging, Deployment & Runtime Control](#section-8-bar-packaging-deployment-runtime-control) | #187–192 | 6 | Build BAR archives, inspect and override BAR properties, deploy and remove applications, control flows, reload servers, and ACE CLI quick reference. |
| **9** | [IBM MQ Queue Managers & Queues](#section-9-ibm-mq-queue-managers-queues) | #193–202 | 10 | Core MQ objects, runmqsc administration, Queue Manager lifecycle commands, and creating, altering, clearing, monitoring, and protecting local queues. |
| **10** | [IBM MQ Networking, Security & Message Testing](#section-10-ibm-mq-networking-security-message-testing) | #203–209 | 7 | TCP listeners, SVRCONN client channels, CHLAUTH and setmqaut security, amqsput/amqsget/amqsbcg testing tools, and IBM MQ CLI quick reference. |
| **11** | [Database Connectivity (SQL Server, ODBC & JDBC)](#section-11-database-connectivity-sql-server-odbc-jdbc) | #210–213 | 4 | Choosing ODBC vs JDBC in ACE, Windows 64-bit ODBC DSN and Linux odbc.ini setup, mqsisetdbparms credentials, mqsicvp verification, and JDBCProviders. |
| **12** | [Monitoring, Tracing & Troubleshooting](#section-12-monitoring-tracing-troubleshooting) | #214–219 | 6 | ACE Web UI monitoring, User/Service trace capture and log formatting, BIP error code lookup, MQRC connection reason codes, and AMQERR01.LOG analysis. |

---

## 3. All Implemented Topics in Part 5: ACE & MQ (Order #131–#219)

### Section 1: ACE & MQ Architecture & Environment
- **Order Range:** #131–136 (**6** topics)
- **Overview:** Core ACE runtime hierarchy, IBM MQ vs ACE role boundaries, terminology glossary, CLI environment initialization, and startup sequence.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 131 | `topic-133` | **ACE Runtime Hierarchy: Node, Server, Application, and Flow** | Beginner (2 min read) | `Integration Node & Server` | [`133-ace-machine-hierarchy.md`](content/part5-ace-mq/133-ace-machine-hierarchy.md) | See the exact container hierarchy from your PC down to Integration Nodes, Integration Servers, Applications, and Message Flows. |
| 132 | `topic-167` | **IBM MQ vs App Connect Enterprise (Roles & Responsibilities)** | Beginner (2 min read) | `IBM MQ vs ACE` | [`167-what-is-ibm-mq-vs-ace.md`](content/part5-ace-mq/167-what-is-ibm-mq-vs-ace.md) | Understand the clear split between IBM MQ (reliable mailboxes & queues) and ACE (logic, mapping & routing). |
| 133 | `topic-134` | **ACE & IBM MQ Terminology Glossary** | Beginner (2 min read) | `ACE & MQ Glossary` | [`134-ace-quick-glossary.md`](content/part5-ace-mq/134-ace-quick-glossary.md) | Plain-English translation of every IBM ACE and IBM MQ term you will see in tutorials, commands, and errors. |
| 134 | `topic-174` | **Initialize the ACE CLI Environment (mqsiprofile)** | Beginner (2 min read) | `mqsiprofile` | [`174-mqsiprofile-and-command-console.md`](content/part5-ace-mq/174-mqsiprofile-and-command-console.md) | Load the IBM App Connect Enterprise environment with mqsiprofile (or open the ACE Console) before running any mqsi command. |
| 135 | `topic-175` | **Resolve 'mqsi' Command Not Recognized Errors** | Beginner (2 min read) | `mqsiprofile` | [`175-fix-mqsi-command-not-recognized.md`](content/part5-ace-mq/175-fix-mqsi-command-not-recognized.md) | Solve 'mqsilist is not recognized' or 'command not found' when running ACE commands outside the IBM Console. |
| 136 | `topic-176` | **Start and Stop IBM MQ and ACE in Sequence (strmqm, mqsistart)** | Beginner (3 min read) | `strmqm & mqsistart` | [`176-real-session-startup-walkthrough.md`](content/part5-ace-mq/176-real-session-startup-walkthrough.md) | Copy-paste startup sequence from zero to running Queue Manager, Integration Node, Integration Server, and queue test. |

### Section 2: ACE Toolkit, Applications, Libraries & Policies
- **Order Range:** #137–143 (**7** topics)
- **Overview:** ACE Toolkit workspace and panels, Application containers, Static vs Shared Libraries, reusable Subflows, and Policy Projects.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 137 | `topic-131` | **Launch ACE Toolkit and Configure a Workspace** | Beginner (2 min read) | `ACE Toolkit Workspace` | [`131-ace-first-time-launch.md`](content/part5-ace-mq/131-ace-first-time-launch.md) | Open IBM App Connect Enterprise Toolkit for the first time, pick a workspace folder, and reach the main workbench. |
| 138 | `topic-132` | **ACE Toolkit Panels and Integration Development Perspective** | Beginner (2 min read) | `Integration Development Perspective` | [`132-ace-toolkit-4-panels.md`](content/part5-ace-mq/132-ace-toolkit-4-panels.md) | Learn the 4 main panes in the ACE Toolkit screen so you never feel lost when editing flows. |
| 139 | `topic-135` | **Create an ACE Application Project** | Beginner (2 min read) | `New Application` | [`135-create-first-application.md`](content/part5-ace-mq/135-create-first-application.md) | Create an Application container in the ACE Toolkit to isolate and organize your message flows. |
| 140 | `topic-136` | **Static Library vs Shared Library** | Beginner (3 min read) | `Static vs Shared Library` | [`136-static-vs-shared-library.md`](content/part5-ace-mq/136-static-vs-shared-library.md) | Know exactly when to use a Static Library (copied into each app) versus a Shared Library (deployed once, shared at runtime). |
| 141 | `topic-137` | **Create and Reference Libraries in an Application** | Beginner (2 min read) | `Manage Library References` | [`137-create-and-reference-libraries.md`](content/part5-ace-mq/137-create-and-reference-libraries.md) | Create a Shared or Static Library and link your Application to it in the Toolkit. |
| 142 | `topic-138` | **Subflows (.subflow): Reusable Flow Blocks** | Beginner (2 min read) | `Subflow (.subflow)` | [`138-subflows-reusable-blocks.md`](content/part5-ace-mq/138-subflows-reusable-blocks.md) | Bundle repeated nodes like audit logging or error handling into a reusable .subflow block. |
| 143 | `topic-139` | **Policy Projects and Resource Packaging Rules** | Beginner (2 min read) | `Policy Project` | [`139-policy-projects-and-packaging-rules.md`](content/part5-ace-mq/139-policy-projects-and-packaging-rules.md) | Keep environment settings (DEV/UAT/PROD hosts, queues, URLs) out of your flow using Policy Projects. |

### Section 3: Message Flows & Execution Model
- **Order Range:** #144–151 (**8** topics)
- **Overview:** Message flow structure, wiring, message lifecycle and transactions, node terminals, message domains, error handling, Flow Exerciser, and design patterns.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 144 | `topic-140` | **Message Flow Architecture (.msgflow)** | Beginner (2 min read) | `Message Flow (.msgflow)` | [`140-what-is-a-message-flow.md`](content/part5-ace-mq/140-what-is-a-message-flow.md) | Understand what a Message Flow is: an event-driven visual pipeline triggered by incoming messages. |
| 145 | `topic-141` | **Create, Wire, and Save a Message Flow** | Beginner (3 min read) | `New Message Flow` | [`141-create-wire-save-message-flow.md`](content/part5-ace-mq/141-create-wire-save-message-flow.md) | Step-by-step guide to creating a .msgflow, dragging nodes from the Palette, wiring terminals, and saving. |
| 146 | `topic-142` | **Message Execution Lifecycle, Logical Trees, and Transactions** | Beginner (2 min read) | `Message Assembly & Transactions` | [`142-life-of-one-message.md`](content/part5-ace-mq/142-life-of-one-message.md) | Trace what ACE does internally from the millisecond a message arrives to commit or rollback. |
| 147 | `topic-143` | **Node Terminals: In, Out, Failure, Catch, and Alternate** | Beginner (2 min read) | `Node Terminals` | [`143-terminals-in-out-failure-catch.md`](content/part5-ace-mq/143-terminals-in-out-failure-catch.md) | Learn what every pin (In, Out, Failure, Catch, Alternate) on a node does when messages succeed or fail. |
| 148 | `topic-144` | **Message Domains and Parsers (JSON, XMLNSC, DFDL, BLOB, MIME, SOAP)** | Beginner (2 min read) | `Message Domain Parser` | [`144-message-domains-parsers.md`](content/part5-ace-mq/144-message-domains-parsers.md) | Choose the right Input Message Domain parser so ACE can read JSON, XML, CSV, fixed-width files, or raw binary. |
| 149 | `topic-146` | **Message Flow Error Handling (Rollback, Catch Terminals, TryCatch)** | Beginner (2 min read) | `TryCatch & Catch Terminals` | [`146-flow-error-handling-trycatch-terminals.md`](content/part5-ace-mq/146-flow-error-handling-trycatch-terminals.md) | Handle errors cleanly in a flow using TryCatch or Input Catch terminals so bad messages are logged safely. |
| 150 | `topic-145` | **Test and Inspect Flows with Flow Exerciser** | Beginner (2 min read) | `Flow Exerciser` | [`145-test-with-flow-exerciser.md`](content/part5-ace-mq/145-test-with-flow-exerciser.md) | Deploy, send a test message, and click green wires and blue envelopes to inspect live message trees inside your flow. |
| 151 | `topic-148` | **Common Message Flow Patterns and Transport Selection (HTTP vs MQ vs File)** | Beginner (2 min read) | `HTTP vs MQ vs File` | [`148-flow-patterns-cheat-sheet.md`](content/part5-ace-mq/148-flow-patterns-cheat-sheet.md) | Learn the 5 real-world ACE flow patterns and pick between HTTP, IBM MQ, and File transport. |

### Section 4: Transformation, Routing & Flow Control Nodes
- **Order Range:** #152–161 (**10** topics)
- **Overview:** Mapping, Compute, JavaCompute, ResetContentDescriptor, Route/Filter, RouteToLabel, FlowOrder, TryCatch/Throw/Trace, and Aggregation nodes.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 152 | `topic-149` | **Choose a Transformation Node (Mapping vs Compute vs JavaCompute)** | Beginner (2 min read) | `Mapping vs Compute vs JavaCompute` | [`149-transformation-nodes-decision.md`](content/part5-ace-mq/149-transformation-nodes-decision.md) | Quick decision table for choosing between Mapping, Compute (ESQL), and JavaCompute in App Connect Enterprise. |
| 153 | `topic-150` | **Mapping Node (.map): Visual Graphical Data Mapping** | Beginner (3 min read) | `Mapping Node (.map)` | [`150-mapping-node-visual-transform.md`](content/part5-ace-mq/150-mapping-node-visual-transform.md) | Create a Graphical Data Map (.map) to drag fields from input schema to output schema without writing ESQL. |
| 154 | `topic-151` | **Compute Node: Transform Messages with ESQL** | Beginner (3 min read) | `Compute` | [`151-compute-node-esql-transform.md`](content/part5-ace-mq/151-compute-node-esql-transform.md) | Write clean ESQL code in a Compute node to build messages, edit headers, query databases, and split outputs. |
| 155 | `topic-152` | **JavaCompute Node: Use Java Libraries & Custom Logic** | Intermediate (2 min read) | `JavaCompute` | [`152-javacompute-node-java-transform.md`](content/part5-ace-mq/152-javacompute-node-java-transform.md) | Run standard Java code inside your message flow when you need Java libraries, regex, or cryptography. |
| 156 | `topic-153` | **ResetContentDescriptor Node: Switch Message Domain Mid-Flow** | Beginner (2 min read) | `ResetContentDescriptor` | [`153-resetcontentdescriptor-switch-parser.md`](content/part5-ace-mq/153-resetcontentdescriptor-switch-parser.md) | Change the Message Domain (for example BLOB to JSON or XMLNSC) mid-flow with zero ESQL. |
| 157 | `topic-163` | **Route vs Filter Nodes: Content-Based Message Routing** | Beginner (2 min read) | `Route & Filter` | [`163-route-vs-filter-node.md`](content/part5-ace-mq/163-route-vs-filter-node.md) | Compare the code-free Route node (unlimited XPath branches) against the older Filter node (ESQL True/False). |
| 158 | `topic-164` | **RouteToLabel and Label Nodes: Dynamic Destination Routing** | Intermediate (2 min read) | `RouteToLabel & Label` | [`164-routetolabel-and-label-nodes.md`](content/part5-ace-mq/164-routetolabel-and-label-nodes.md) | Jump cleanly to different Label branches using a destination list name set in Compute or SOAPInput. |
| 159 | `topic-147` | **FlowOrder Node: Enforce Sequential Branch Execution Order** | Beginner (2 min read) | `FlowOrder` | [`147-floworder-control-execution-order.md`](content/part5-ace-mq/147-floworder-control-execution-order.md) | Guarantee whether Branch 1 finishes completely before Branch 2 starts when splitting one wire. |
| 160 | `topic-165` | **TryCatch, Throw, and Trace Nodes: Error Control and Debug Logging** | Beginner (2 min read) | `TryCatch, Throw & Trace` | [`165-trycatch-throw-and-trace-nodes.md`](content/part5-ace-mq/165-trycatch-throw-and-trace-nodes.md) | Catch local errors with TryCatch, fail explicitly with Throw, and write quick debug logs using Trace. |
| 161 | `topic-166` | **Aggregation Nodes (AggregateControl, Request, Reply): Fan-Out / Fan-In** | Intermediate (2 min read) | `AggregateControl, AggregateRequest & AggregateReply` | [`166-aggregation-nodes-fan-out-in.md`](content/part5-ace-mq/166-aggregation-nodes-fan-out-in.md) | Call 2 or more backend services in parallel and combine their replies into one message with Aggregation nodes. |

### Section 5: Transport & Integration Nodes (MQ, HTTP & File)
- **Order Range:** #162–170 (**9** topics)
- **Overview:** IBM MQ nodes (MQInput, MQOutput, MQGet, MQReply), HTTP/REST nodes (HTTPInput, HTTPReply, HTTPRequest), and File nodes (FileInput, FileOutput, FileRead).

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 162 | `topic-154` | **IBM MQ Nodes Comparison (MQInput, MQOutput, MQGet, MQReply)** | Beginner (2 min read) | `MQInput, MQOutput, MQGet & MQReply` | [`154-mq-nodes-overview.md`](content/part5-ace-mq/154-mq-nodes-overview.md) | Tell the 4 core IBM MQ nodes apart at a glance: MQInput starts a flow, MQOutput sends, MQGet reads mid-flow, MQReply answers. |
| 163 | `topic-155` | **MQInput Node: Start a Flow from a Queue** | Beginner (2 min read) | `MQInput` | [`155-mqinput-node.md`](content/part5-ace-mq/155-mqinput-node.md) | Configure MQInput to trigger a message flow whenever a message lands on an IBM MQ queue. |
| 164 | `topic-156` | **MQOutput Node: Send Messages to Static or Dynamic Queues** | Beginner (2 min read) | `MQOutput` | [`156-mqoutput-node.md`](content/part5-ace-mq/156-mqoutput-node.md) | Configure MQOutput to write messages to a static queue or dynamically route them using LocalEnvironment. |
| 165 | `topic-157` | **MQGet Node: Read a Queue Mid-Flow** | Intermediate (2 min read) | `MQGet` | [`157-mqget-node.md`](content/part5-ace-mq/157-mqget-node.md) | Use MQGet in the middle of a flow to fetch a queued message on demand, often matching by Correlation ID. |
| 166 | `topic-158` | **MQReply Node: Send Replies Using MQMD ReplyToQ** | Beginner (2 min read) | `MQReply` | [`158-mqreply-node.md`](content/part5-ace-mq/158-mqreply-node.md) | Automatically send an MQ response back to the queue and queue manager listed in the incoming message header. |
| 167 | `topic-159` | **HTTPInput and HTTPReply Nodes: Expose HTTP/REST Endpoints** | Beginner (3 min read) | `HTTPInput & HTTPReply` | [`159-httpinput-and-httpreply-nodes.md`](content/part5-ace-mq/159-httpinput-and-httpreply-nodes.md) | Build an HTTP/REST API endpoint in minutes by pairing HTTPInput at the start with HTTPReply at the end. |
| 168 | `topic-160` | **HTTPRequest Node: Call an External REST API** | Beginner (2 min read) | `HTTPRequest` | [`160-httprequest-node.md`](content/part5-ace-mq/160-httprequest-node.md) | Make outbound GET/POST/PUT REST API calls mid-flow with HTTPRequest and handle API error status codes. |
| 169 | `topic-161` | **FileInput Node: Poll Directories and Split File Records** | Beginner (2 min read) | `FileInput` | [`161-fileinput-node.md`](content/part5-ace-mq/161-fileinput-node.md) | Poll a folder for CSV, XML, or text files and split records one-by-one into your message flow. |
| 170 | `topic-162` | **FileOutput and FileRead Nodes: Write and Read Files** | Beginner (2 min read) | `FileOutput & FileRead` | [`162-fileoutput-and-fileread-nodes.md`](content/part5-ace-mq/162-fileoutput-and-fileread-nodes.md) | Write flow messages to disk with FileOutput (plus Finish File) or read a file mid-flow with FileRead. |

### Section 6: ACE–IBM MQ Connectivity
- **Order Range:** #171–175 (**5** topics)
- **Overview:** Local Bindings vs Remote Client transport modes, linking Integration Nodes with -q, direct Queue Manager connections, and MQEndpoint policies.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 171 | `topic-172` | **Local Bindings vs Remote MQ Client Mode** | Beginner (2 min read) | `LOCAL vs CLIENT Mode` | [`172-local-bindings-vs-remote-client.md`](content/part5-ace-mq/172-local-bindings-vs-remote-client.md) | Know the difference between fast shared-memory Local Bindings mode and TCP/IP Client mode to a remote MQ server. |
| 172 | `topic-168` | **Associate an Integration Node with a Queue Manager (mqsicreatebroker -q)** | Beginner (2 min read) | `mqsicreatebroker -q` | [`168-link-node-to-queue-manager.md`](content/part5-ace-mq/168-link-node-to-queue-manager.md) | Associate an ACE Integration Node with a default local Queue Manager using mqsicreatebroker -q. |
| 173 | `topic-169` | **Connect MQ Nodes Directly by Queue Manager Name** | Beginner (2 min read) | `MQ Connection Properties` | [`169-connect-by-queue-manager-name.md`](content/part5-ace-mq/169-connect-by-queue-manager-name.md) | Configure MQInput or MQOutput to connect directly via default local Queue Manager or local QMGR name. |
| 174 | `topic-170` | **Connect MQ Nodes Using an MQEndpoint Policy** | Beginner (3 min read) | `MQEndpoint Policy` | [`170-connect-by-mqendpoint-policy.md`](content/part5-ace-mq/170-connect-by-mqendpoint-policy.md) | Create an MQEndpoint policy inside a Policy Project so you can swap MQ servers across DEV/UAT/PROD without changing flows. |
| 175 | `topic-171` | **Queue Manager Name vs MQEndpoint Policy** | Beginner (2 min read) | `Direct QMGR vs MQEndpoint Policy` | [`171-qmgr-name-vs-policy-decision.md`](content/part5-ace-mq/171-qmgr-name-vs-policy-decision.md) | Quick decision matrix comparing direct QMGR connection on the node against an MQEndpoint policy. |

### Section 7: Integration Nodes & Integration Servers
- **Order Range:** #176–186 (**11** topics)
- **Overview:** Create, start, stop, inspect, and configure Integration Nodes, Managed Integration Servers, Independent Integration Servers, and server.conf.yaml.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 176 | `topic-178` | **Create and Delete Integration Nodes (mqsicreatebroker, mqsideletebroker)** | Beginner (2 min read) | `mqsicreatebroker & mqsideletebroker` | [`178-mqsicreatebroker-and-mqsideletebroker.md`](content/part5-ace-mq/178-mqsicreatebroker-and-mqsideletebroker.md) | Create a brand-new Integration Node (optionally linked to an MQ Queue Manager) or delete a stopped node. |
| 177 | `topic-179` | **Start and Stop Integration Nodes (mqsistart, mqsistop)** | Beginner (2 min read) | `mqsistart & mqsistop` | [`179-mqsistart-and-mqsistop.md`](content/part5-ace-mq/179-mqsistart-and-mqsistop.md) | Start and cleanly stop an Integration Node (and discover why -i force stop is only for emergencies). |
| 178 | `topic-177` | **List and Inspect Integration Nodes, Servers, and Applications (mqsilist)** | Beginner (2 min read) | `mqsilist` | [`177-mqsilist-inspect-nodes-servers.md`](content/part5-ace-mq/177-mqsilist-inspect-nodes-servers.md) | List all Integration Nodes, managed Integration Servers, deployed Applications, and live Message Flow statuses. |
| 179 | `topic-180` | **Inspect Runtime Properties (mqsireportproperties)** | Intermediate (2 min read) | `mqsireportproperties` | [`180-integration-node-properties.md`](content/part5-ace-mq/180-integration-node-properties.md) | Inspect runtime properties of an Integration Node, HTTP listener ports, or server JVM heap using mqsireportproperties. |
| 180 | `topic-181` | **Modify Runtime Properties (mqsichangeproperties)** | Intermediate (2 min read) | `mqsichangeproperties` | [`181-mqsichangeproperties-guide.md`](content/part5-ace-mq/181-mqsichangeproperties-guide.md) | Modify HTTP ports, JVM memory, or embedded cache settings on a running Integration Node or Server. |
| 181 | `topic-182` | **Managed Integration Servers: Process Isolation and Architecture** | Beginner (2 min read) | `Managed Integration Server` | [`182-integration-servers-managed.md`](content/part5-ace-mq/182-integration-servers-managed.md) | Understand Integration Servers inside an Integration Node: isolated OS processes with their own JVM, HTTP ports, and apps. |
| 182 | `topic-183` | **Create a Managed Integration Server (mqsicreateexecutiongroup)** | Beginner (2 min read) | `mqsicreateexecutiongroup` | [`183-mqsicreateexecutiongroup.md`](content/part5-ace-mq/183-mqsicreateexecutiongroup.md) | Add a new managed Integration Server inside a running Integration Node. |
| 183 | `topic-184` | **Start and Stop a Managed Integration Server (mqsistart -e, mqsistop -e)** | Beginner (2 min read) | `mqsistart -e & mqsistop -e` | [`184-mqsistart-and-stop-server-command.md`](content/part5-ace-mq/184-mqsistart-and-stop-server-command.md) | Start or stop one specific Integration Server without restarting the entire Integration Node. |
| 184 | `topic-185` | **Delete a Managed Integration Server (mqsideleteexecutiongroup)** | Beginner (2 min read) | `mqsideleteexecutiongroup` | [`185-mqsideleteexecutiongroup.md`](content/part5-ace-mq/185-mqsideleteexecutiongroup.md) | Permanently delete a managed Integration Server and all apps deployed inside it from an Integration Node. |
| 185 | `topic-186` | **Create and Run an Independent Integration Server (mqsicreateworkdir, IntegrationServer)** | Beginner (3 min read) | `mqsicreateworkdir & IntegrationServer` | [`186-independent-integration-server.md`](content/part5-ace-mq/186-independent-integration-server.md) | Create and launch a lightweight, standalone ACE Integration Server in seconds with zero Integration Node required. |
| 186 | `topic-187` | **Configure Integration Servers with server.conf.yaml** | Beginner (2 min read) | `server.conf.yaml` | [`187-server-conf-yaml-configuration.md`](content/part5-ace-mq/187-server-conf-yaml-configuration.md) | Edit server.conf.yaml to set REST admin ports, HTTP listener ports, default Queue Manager, and JVM heap cleanly. |

### Section 8: BAR Packaging, Deployment & Runtime Control
- **Order Range:** #187–192 (**6** topics)
- **Overview:** Build BAR archives, inspect and override BAR properties, deploy and remove applications, control flows, reload servers, and ACE CLI quick reference.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 187 | `topic-188` | **Package Applications into BAR Files (Toolkit & ibmint package)** | Beginner (2 min read) | `ibmint package` | [`188-bar-packaging-and-ibmint.md`](content/part5-ace-mq/188-bar-packaging-and-ibmint.md) | Bundle Applications, Shared Libraries, and Policies into a deployable .bar file using the Toolkit or CI/CD CLI. |
| 188 | `topic-189` | **Inspect and Override BAR Properties (mqsireadbar, mqsiapplybaroverride)** | Intermediate (2 min read) | `mqsireadbar & mqsiapplybaroverride` | [`189-mqsireadbar-and-mqsiapplybaroverride.md`](content/part5-ace-mq/189-mqsireadbar-and-mqsiapplybaroverride.md) | Read every configurable property inside a .bar file with mqsireadbar and swap values per environment using mqsiapplybaroverride. |
| 189 | `topic-190` | **Deploy and Remove BAR Applications (mqsideploy)** | Beginner (2 min read) | `mqsideploy` | [`190-mqsideploy-command.md`](content/part5-ace-mq/190-mqsideploy-command.md) | Deploy a .bar file from the CLI onto a managed server or an Independent Integration Server (or delete deployed apps). |
| 190 | `topic-191` | **Start and Stop Message Flows and Applications (mqsistartmsgflow, mqsistopmsgflow)** | Beginner (2 min read) | `mqsistartmsgflow & mqsistopmsgflow` | [`191-mqsistartmsgflow-and-stopmsgflow.md`](content/part5-ace-mq/191-mqsistartmsgflow-and-stopmsgflow.md) | Pause or resume individual Message Flows or entire Applications without stopping the Integration Server. |
| 191 | `topic-192` | **Reload Integration Servers and Security Credentials (mqsireload)** | Intermediate (2 min read) | `mqsireload` | [`192-mqsireload-and-flow-control.md`](content/part5-ace-mq/192-mqsireload-and-flow-control.md) | Use mqsireload to bounce managed servers after updating security/DB credentials (mqsisetdbparms) or shared classes. |
| 192 | `topic-196` | **ACE CLI Commands Quick Reference** | Beginner (2 min read) | `ACE CLI Reference` | [`196-ace-commands-cheat-sheet.md`](content/part5-ace-mq/196-ace-commands-cheat-sheet.md) | One-page copy-paste reference for every daily ACE CLI command covering Nodes, Servers, BARs, Flows, and Trace. |

### Section 9: IBM MQ Queue Managers & Queues
- **Order Range:** #193–202 (**10** topics)
- **Overview:** Core MQ objects, runmqsc administration, Queue Manager lifecycle commands, and creating, altering, clearing, monitoring, and protecting local queues.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 193 | `topic-198` | **IBM MQ Core Object Types (Queue Manager, Queue, Listener, Channel)** | Beginner (2 min read) | `QMGR, Queue, Listener & Channel` | [`198-mq-object-types-overview.md`](content/part5-ace-mq/198-mq-object-types-overview.md) | Understand the 4 building blocks inside every IBM MQ setup: Queue Managers, Queues, Listeners, and Channels. |
| 194 | `topic-197` | **Run Interactive and Scripted MQSC Commands (runmqsc)** | Beginner (2 min read) | `runmqsc` | [`197-runmqsc-and-mqsc-basics.md`](content/part5-ace-mq/197-runmqsc-and-mqsc-basics.md) | Open runmqsc to create queues, check queue depth, start listeners, and configure channels inside an IBM MQ Queue Manager. |
| 195 | `topic-199` | **Create a Queue Manager (crtmqm)** | Beginner (2 min read) | `crtmqm` | [`199-crtmqm-create-queue-manager.md`](content/part5-ace-mq/199-crtmqm-create-queue-manager.md) | Create a new IBM MQ Queue Manager from the command line using crtmqm (and make it the default with -q). |
| 196 | `topic-200` | **Start, Stop, and Delete Queue Managers (strmqm, endmqm, dltmqm)** | Beginner (2 min read) | `strmqm, endmqm & dltmqm` | [`200-strmqm-endmqm-dltmqm.md`](content/part5-ace-mq/200-strmqm-endmqm-dltmqm.md) | Start a Queue Manager with strmqm, shut it down cleanly or immediately with endmqm, and remove old QMGRs with dltmqm. |
| 197 | `topic-201` | **Check Queue Manager Status and MQ Version (dspmq, dspmqver)** | Beginner (2 min read) | `dspmq & dspmqver` | [`201-dspmq-and-dspmqver.md`](content/part5-ace-mq/201-dspmq-and-dspmqver.md) | Check which Queue Managers exist and whether they are Running or Ended using dspmq, and check installed MQ version with dspmqver. |
| 198 | `topic-202` | **Create Local Queues (DEFINE QLOCAL)** | Beginner (2 min read) | `DEFINE QLOCAL` | [`202-define-qlocal-create-queue.md`](content/part5-ace-mq/202-define-qlocal-create-queue.md) | Create durable local queues in IBM MQ using runmqsc DEFINE QLOCAL or MQ Explorer. |
| 199 | `topic-203` | **Inspect and Modify Local Queues (DISPLAY QLOCAL, ALTER QLOCAL)** | Beginner (2 min read) | `DISPLAY QLOCAL & ALTER QLOCAL` | [`203-display-queue-and-alter-qlocal.md`](content/part5-ace-mq/203-display-queue-and-alter-qlocal.md) | List user queues, check current queue depth (CURDEPTH), enable/disable PUT/GET, and raise MAXDEPTH with ALTER QLOCAL. |
| 200 | `topic-204` | **Clear and Delete Local Queues (CLEAR QLOCAL, DELETE QLOCAL)** | Beginner (2 min read) | `CLEAR QLOCAL & DELETE QLOCAL` | [`204-clear-and-delete-qlocal.md`](content/part5-ace-mq/204-clear-and-delete-qlocal.md) | Empty stuck test messages from a queue with CLEAR QLOCAL, or permanently remove an obsolete queue with DELETE QLOCAL. |
| 201 | `topic-205` | **Monitor Queue Depth and Active Handles (DISPLAY QSTATUS)** | Intermediate (2 min read) | `DISPLAY QSTATUS` | [`205-display-qstatus-monitor-queues.md`](content/part5-ace-mq/205-display-qstatus-monitor-queues.md) | Diagnose stuck queues by checking live open readers (IPPROCS), writers (OPPROCS), and exact connected PIDs with TYPE(HANDLE). |
| 202 | `topic-206` | **Configure Dead-Letter, Backout, and Alias Queues (DEADQ, BOQNAME, DEFINE QALIAS)** | Intermediate (2 min read) | `DEADQ, BOQNAME & DEFINE QALIAS` | [`206-dead-letter-and-alias-queues.md`](content/part5-ace-mq/206-dead-letter-and-alias-queues.md) | Set up a Dead-Letter Queue + Backout Queue to capture poison messages, and create QALIAS shortcuts. |

### Section 10: IBM MQ Networking, Security & Message Testing
- **Order Range:** #203–209 (**7** topics)
- **Overview:** TCP listeners, SVRCONN client channels, CHLAUTH and setmqaut security, amqsput/amqsget/amqsbcg testing tools, and IBM MQ CLI quick reference.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 203 | `topic-207` | **Configure and Manage MQ Listeners (DEFINE LISTENER, DISPLAY LSSTATUS)** | Beginner (3 min read) | `DEFINE LISTENER & DISPLAY LSSTATUS` | [`207-mq-listeners-port-1414.md`](content/part5-ace-mq/207-mq-listeners-port-1414.md) | Open a TCP/IP listening port (default 1414) on your Queue Manager, discover active or custom listener ports, and alter ports safely. |
| 204 | `topic-208` | **Create and Monitor Server-Connection Channels (DEFINE CHANNEL(SVRCONN))** | Beginner (2 min read) | `DEFINE CHANNEL(SVRCONN) & DISPLAY CHSTATUS` | [`208-mq-server-connection-channels.md`](content/part5-ace-mq/208-mq-server-connection-channels.md) | Create a SVRCONN channel for remote ACE MQEndpoint policies, Java apps, and MQ Explorer clients. |
| 205 | `topic-209` | **Configure MQ Channel Authentication and Permissions (CHLAUTH, CONNAUTH, setmqaut)** | Intermediate (2 min read) | `SET CHLAUTH & setmqaut` | [`209-mq-channel-authentication-dev.md`](content/part5-ace-mq/209-mq-channel-authentication-dev.md) | Understand why IBM MQ blocks remote connections by default with MQRC 2035 (CHLAUTH & CONNAUTH) and how to configure access safely. |
| 206 | `topic-210` | **Send Test Messages to an MQ Queue (amqsput)** | Beginner (2 min read) | `amqsput` | [`210-amqsput-send-test-message.md`](content/part5-ace-mq/210-amqsput-send-test-message.md) | Quickly inject a test text or JSON message onto any MQ queue directly from your terminal using IBM's amqsput sample tool. |
| 207 | `topic-211` | **Read and Consume Messages from an MQ Queue (amqsget)** | Beginner (2 min read) | `amqsget` | [`211-amqsget-read-test-message.md`](content/part5-ace-mq/211-amqsget-read-test-message.md) | Read and remove messages from an output queue cleanly using IBM's amqsget CLI tool. |
| 208 | `topic-212` | **Browse MQ Messages and MQMD Headers Non-Destructively (amqsbcg)** | Beginner (2 min read) | `amqsbcg` | [`212-amqsbcg-browse-without-removing.md`](content/part5-ace-mq/212-amqsbcg-browse-without-removing.md) | Inspect MQMD headers (MsgId, CorrelId, ReplyToQ) and payload bytes non-destructively using amqsbcg. |
| 209 | `topic-214` | **IBM MQ CLI Commands Quick Reference** | Beginner (2 min read) | `IBM MQ CLI Reference` | [`214-mq-commands-cheat-sheet.md`](content/part5-ace-mq/214-mq-commands-cheat-sheet.md) | One-page copy-paste reference for all IBM MQ OS commands, runmqsc object commands, and amqs sample testing tools. |

### Section 11: Database Connectivity (SQL Server, ODBC & JDBC)
- **Order Range:** #210–213 (**4** topics)
- **Overview:** Choosing ODBC vs JDBC in ACE, Windows 64-bit ODBC DSN and Linux odbc.ini setup, mqsisetdbparms credentials, mqsicvp verification, and JDBCProviders.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 210 | `topic-215` | **ODBC vs JDBC in ACE and SQL Server Network Prerequisites** | Beginner (2 min read) | `ODBC vs JDBC` | [`215-odbc-vs-jdbc-in-ace.md`](content/part5-ace-mq/215-odbc-vs-jdbc-in-ace.md) | Know when ACE needs an ODBC Data Source (Compute, Database, Filter) versus a JDBC Providers Policy (Mapping, JavaCompute). |
| 211 | `topic-216` | **Connect ACE to SQL Server on Windows (64-bit ODBC)** | Beginner (3 min read) | `odbcad32.exe (64-bit)` | [`216-sql-server-odbc-windows-64bit.md`](content/part5-ace-mq/216-sql-server-odbc-windows-64bit.md) | Complete step-by-step guide to creating a 64-bit System DSN in Windows so IBM ACE can connect to Microsoft SQL Server. |
| 212 | `topic-217` | **Connect ACE to SQL Server on Linux (odbc.ini & ODBCINI)** | Beginner (3 min read) | `odbc.ini & ODBCINI` | [`217-sql-server-odbc-linux-odbcini.md`](content/part5-ace-mq/217-sql-server-odbc-linux-odbcini.md) | Configure odbc.ini, ACE's bundled DataDirect SQL Server driver (UKsqls95.so), and ODBCINI on Linux or containers. |
| 213 | `topic-218` | **Configure Database Credentials, Verify with mqsicvp, and Query SQL Server** | Beginner (3 min read) | `mqsisetdbparms & mqsicvp` | [`218-sql-server-credentials-mqsicvp-test.md`](content/part5-ace-mq/218-sql-server-credentials-mqsicvp-test.md) | Bind SQL Server login credentials with mqsisetdbparms, test live with mqsicvp, query SQL Server from ESQL, or configure JDBCProviders. |

### Section 12: Monitoring, Tracing & Troubleshooting
- **Order Range:** #214–219 (**6** topics)
- **Overview:** ACE Web UI monitoring, User/Service trace capture and log formatting, BIP error code lookup, MQRC connection reason codes, and AMQERR01.LOG analysis.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 214 | `topic-195` | **Monitor and Administer Flows with ACE Web UI and REST Admin Port** | Beginner (2 min read) | `ACE Web UI` | [`195-ace-web-ui-and-rest-admin.md`](content/part5-ace-mq/195-ace-web-ui-and-rest-admin.md) | Monitor flows, deploy BARs, and toggle User Trace directly from your web browser using the built-in ACE Web UI. |
| 215 | `topic-193` | **Enable and Disable User and Service Trace (mqsichangetrace)** | Intermediate (2 min read) | `mqsichangetrace` | [`193-mqsichangetrace-troubleshooting.md`](content/part5-ace-mq/193-mqsichangetrace-troubleshooting.md) | Capture step-by-step execution trace logs when Flow Exerciser isn't available (or in headless test/UAT servers). |
| 216 | `topic-194` | **Extract and Format ACE Trace Logs (mqsireadlog, mqsiformatlog)** | Intermediate (2 min read) | `mqsireadlog & mqsiformatlog` | [`194-mqsireadlog-and-mqsiformatlog.md`](content/part5-ace-mq/194-mqsireadlog-and-mqsiformatlog.md) | Export binary trace buffers into raw XML with mqsireadlog and convert them into human-readable text with mqsiformatlog. |
| 217 | `topic-219` | **ACE BIP Info and Error Codes Reference (mqsiexplain)** | Beginner (3 min read) | `BIP Codes & mqsiexplain` | [`219-bip-codes-reference-directory.md`](content/part5-ace-mq/219-bip-codes-reference-directory.md) | Instant plain-English guide to every common IBM ACE BIP info and error code grouped by what you were doing when you saw it. |
| 218 | `topic-173` | **Troubleshoot IBM MQ Connection Reason Codes (MQRC 2059, 2058, 2085, 2035, 2538)** | Beginner (2 min read) | `MQRC 2059 2058 2085 2035 2538` | [`173-common-mq-connection-errors.md`](content/part5-ace-mq/173-common-mq-connection-errors.md) | Decode and fix the 5 most frequent IBM MQ connection errors when wiring ACE to queues. |
| 219 | `topic-213` | **Inspect IBM MQ Error Logs (AMQERR01.LOG) and Decode mqrc Codes** | Beginner (2 min read) | `AMQERR01.LOG & mqrc` | [`213-mq-errors-log-var-mqm.md`](content/part5-ace-mq/213-mq-errors-log-var-mqm.md) | Find AMQERR01.LOG on Windows or Linux to diagnose MQ startup failures, 2035 permission errors, and channel drops fast. |

---

## 4. Implemented Task Log (Hands-On Lab Tasks)

| Task ID | Title | Steps | Images | Source File |
| :--- | :--- | :--- | :--- | :--- |
| `ace-mq/01-connect-two-applications-through-mq-queues` | **Connect Two Applications Through MQ Queues** | 18 steps (includes 2 methods: Direct QMGR & Policy) | 3 screenshots | [`01-connect-two-applications-through-mq-queues.md`](content/tasks/ace-mq/01-connect-two-applications-through-mq-queues.md) |

---

## 5. Implemented Visual Assets (`public/images/ace/`)

- **Architecture & Flow Diagrams (7 SVGs):**
  - `public/images/ace/diagram-ace-mq-architecture.svg`
  - `public/images/ace/diagram-message-lifecycle.svg`
  - `public/images/ace/diagram-mq-nodes.svg`
  - `public/images/ace/diagram-sql-server-odbc-jdbc.svg`
  - `public/images/ace/diagram-static-vs-shared-library.svg`
  - `public/images/ace/diagram-terminals-wiring.svg`
  - `public/images/ace/diagram-transform-nodes.svg`
- **Toolkit, MQ Explorer & Runtime Screenshots (40 PNGs):**
  - Stored in `public/images/ace/*.png` covering ACE Toolkit setup, Application/Library wizards, Mapping editor, Flow Exerciser, Compute/JavaCompute/Route/HTTP/File/Trace node properties, BAR editor, ACE Web UI, and MQ Explorer queues.

---

## 6. Codebase & UI Wiring for ACE & MQ

| Area | File | What Is Implemented |
| :--- | :--- | :--- |
| **Part Definition & Aliases** | [`src/data/topics.ts`](src/data/topics.ts) | Registers `Part 5: ACE & MQ` in `MAIN_SECTIONS` and maps legacy ACE/MQ slugs in `LEGACY_TOPIC_ALIASES` |
| **Type Definitions** | [`src/types/index.ts`](src/types/index.ts) | Includes `Part 5: ACE & MQ` in `PartType` union |
| **Content Compiler** | [`scripts/compile-content.mjs`](scripts/compile-content.mjs) | Compiles `content/part5-ace-mq/*.md` into `src/data/generated-topics.json` & `src/data/generated-sections.json` scoped by `(part, sectionNumber)` |
| **Task Compiler** | [`scripts/compile-tasks.mjs`](scripts/compile-tasks.mjs) | Compiles `content/tasks/ace-mq/*.md` with auto-linking into `src/data/generated-tasks.json` |
| **Home, Sidebar & Search Views** | [`src/components/HomeView.tsx`](src/components/HomeView.tsx), [`src/components/Sidebar.tsx`](src/components/Sidebar.tsx), [`src/components/SearchModal.tsx`](src/components/SearchModal.tsx) | Part-scoped section listing, accordion persistence (`part::sectionNumber`), and section filter dropdown |
| **Progress & Knowledge Base** | [`src/components/ProgressView.tsx`](src/components/ProgressView.tsx), [`src/components/KnowledgeBaseView.tsx`](src/components/KnowledgeBaseView.tsx) | Dedicated ACE & MQ progress tracking bar and `ACE & MQ` category filter |
| **QA / Mobile Audit** | [`scripts/verify-ace-mq.mjs`](scripts/verify-ace-mq.mjs) | Playwright audit across `topic-131` to `topic-253` for 360px overflow, tables, colors, and images |

---

## 7. Related Section: Part 6 — ESQL (Topics 220–253)

> Note: ESQL is maintained as a separate top-level part (**Part 6: ESQL**) and was kept completely unchanged.

### Section 45: Fundamentals (Topics 220–233, 14 topics)

| # | Topic ID | Title | Level | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 220 | `topic-220` | **Introduction: Compute, Filter & Database Nodes** | Beginner | [`220-esql-introduction-and-nodes.md`](content/part6-esql/220-esql-introduction-and-nodes.md) | Understand what ESQL is, where .esql files run, and how Compute, Filter, and Database nodes differ. |
| 221 | `topic-221` | **The 4 Message Trees (Root, Env, LocalEnv, ExceptionList)** | Beginner | [`221-esql-four-message-trees.md`](content/part6-esql/221-esql-four-message-trees.md) | Understand the four logical trees that travel with every ACE message, which ones are read-only, and when to use each. |
| 222 | `topic-222` | **Compute Module, Main() & Compute Mode** | Beginner | [`222-esql-compute-module-and-mode.md`](content/part6-esql/222-esql-compute-module-and-mode.md) | Understand the Compute module template, Main(), CopyMessageHeaders(), CopyEntireMessage(), RETURN TRUE/FALSE, and Compute mode. |
| 223 | `topic-223` | **Variables (DECLARE), Data Types & Modifiers** | Beginner | [`223-esql-variables-and-data-types.md`](content/part6-esql/223-esql-variables-and-data-types.md) | Declare variables with ESQL data types (CHARACTER, DECIMAL, FLOAT, DATE, BLOB, ROW, REFERENCE) and modifiers (CONSTANT, EXTERNAL, SHARED + BEGIN ATOMIC). |
| 224 | `topic-224` | **Tree Navigation: Paths, Attributes & Namespaces** | Beginner | [`224-esql-navigating-message-tree.md`](content/part6-esql/224-esql-navigating-message-tree.md) | Navigate fields, indexes ([1], [<]), CARDINALITY, EXISTS, XML attributes, root element names, and XML namespaces in ESQL. |
| 225 | `topic-225` | **NULL Handling, COALESCE & Three-Valued Logic** | Beginner | [`225-esql-read-fields-and-nulls.md`](content/part6-esql/225-esql-read-fields-and-nulls.md) | Prevent silent NULL propagation in ESQL strings, math, and IF checks using COALESCE, EXISTS, IS NULL, and three-valued logic. |
| 226 | `topic-226` | **XMLNSC vs JSON Trees, Attributes & Arrays** | Beginner | [`226-esql-xmlnsc-vs-json.md`](content/part6-esql/226-esql-xmlnsc-vs-json.md) | Compare XMLNSC and JSON message trees in ESQL: root wrappers, attributes, namespaces, data types, and array representation. |
| 227 | `topic-227` | **Building Output Messages & Parser Domains** | Beginner | [`227-esql-write-output-fields.md`](content/part6-esql/227-esql-write-output-fields.md) | Build OutputRoot cleanly by preserving Properties and transport headers, selecting the target Domain (JSON/XMLNSC), and keeping child order valid. |
| 228 | `topic-228` | **Arrays, CARDINALITY & JSON.Array** | Beginner | [`228-esql-arrays-and-cardinality.md`](content/part6-esql/228-esql-arrays-and-cardinality.md) | Work with repeating XML tags and JSON arrays using 1-based indexing ([1], [<]), CARDINALITY(), and IDENTITY (JSON.Array). |
| 229 | `topic-229` | **Control Flow: IF, CASE & Loops (WHILE, FOR, LOOP, REPEAT)** | Beginner | [`229-esql-if-case-loops.md`](content/part6-esql/229-esql-if-case-loops.md) | Branch logic with IF/ELSEIF/ELSE and CASE, and iterate using WHILE, FOR ... AS ...[], labelled LOOP, REPEAT...UNTIL, LEAVE, and ITERATE. |
| 230 | `topic-230` | **String Functions (SUBSTRING, TRIM, LEFT, RIGHT, REPLICATE)** | Beginner | [`230-esql-string-functions.md`](content/part6-esql/230-esql-string-functions.md) | Slice, trim, search, replace, repeat, pad, and concatenate strings in ESQL with 1-based string functions. |
| 231 | `topic-231` | **CAST Type Conversions & Math Functions** | Beginner | [`231-esql-cast-and-math-functions.md`](content/part6-esql/231-esql-cast-and-math-functions.md) | Convert types safely using CAST(... AS ... DEFAULT ...), encode/decode BLOBs with CCSID, and calculate values with ROUND, ABS, MOD, CEIL, and FLOOR. |
| 232 | `topic-232` | **Date & Time Functions (CURRENT_DATE, TIMESTAMP & FORMAT)** | Beginner | [`232-esql-date-time-functions.md`](content/part6-esql/232-esql-date-time-functions.md) | Read system dates/timestamps, parse custom date strings like dd/MM/yyyy, reformat to ISO strings with CAST ... FORMAT, and add INTERVAL values. |
| 233 | `topic-233` | **Common Mistakes & Quick Fixes** | Beginner | [`233-esql-common-mistakes.md`](content/part6-esql/233-esql-common-mistakes.md) | Spot and fix the top 10 mistakes ACE developers make in ESQL — quotes, 0-based indexes, Filter Root vs InputRoot, Compute mode, JSON.Array, and PROPAGATE. |

### Section 46: Advanced (Topics 234–245, 12 topics)

| # | Topic ID | Title | Level | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 234 | `topic-234` | **Tree Mutation: CREATE FIELD, LASTCHILD, DELETE & DETACH** | Beginner | [`234-esql-create-field-lastchild-delete.md`](content/part6-esql/234-esql-create-field-lastchild-delete.md) | Create, append, prepend, delete, and move message tree nodes cleanly using CREATE FIELD, CREATE LASTCHILD/FIRSTCHILD, DELETE FIELD, and DETACH/ATTACH. |
| 235 | `topic-235` | **REFERENCE Pointers, MOVE & LASTMOVE (Fast Loops)** | Intermediate | [`235-esql-reference-pointers.md`](content/part6-esql/235-esql-reference-pointers.md) | Loop fast over repeating elements with REFERENCE, LASTMOVE, and MOVE NEXTSIBLING REPEAT TYPE NAME, plus inspect dynamic fields with FIELDNAME and FIELDVALUE. |
| 236 | `topic-236` | **SELECT on Message Trees (SELECT ITEM, THE & COUNT)** | Beginner | [`236-esql-select-on-message-tree.md`](content/part6-esql/236-esql-select-on-message-tree.md) | Filter, reshape, search, and aggregate repeating XML or JSON fields in memory using SELECT, FROM ...[], SELECT ITEM, THE(), and COUNT(*). |
| 237 | `topic-237` | **Environment vs LocalEnvironment** | Beginner | [`237-esql-environment-vs-localenvironment.md`](content/part6-esql/237-esql-environment-vs-localenvironment.md) | Separate Environment (flow-wide user scratchpad under Environment.Variables) from LocalEnvironment (steering ACE nodes like HTTP, REST, MQ, and Compute mode). |
| 238 | `topic-238` | **PROPAGATE: Splitting Batches & Routing Terminals** | Intermediate | [`238-esql-propagate-multiple-outputs.md`](content/part6-esql/238-esql-propagate-multiple-outputs.md) | Emit multiple messages from a single input and route to specific Compute terminals ('out', 'out1') using PROPAGATE, DELETE DEFAULT/NONE, and RETURN FALSE. |
| 239 | `topic-239` | **Database Access: PASSTHRU, Parameters & Setup** | Intermediate | [`239-esql-database-passthru-select.md`](content/part6-esql/239-esql-database-passthru-select.md) | Query and update SQL Server, DB2, Oracle, or PostgreSQL from ESQL using parameterized PASSTHRU, DSN configuration, credentials/vault, and Transaction modes. |
| 240 | `topic-240` | **Error Handling: THROW, Handlers & ExceptionList** | Intermediate | [`240-esql-exception-handling.md`](content/part6-esql/240-esql-exception-handling.md) | Raise controlled exceptions with THROW USER EXCEPTION, catch local runtime/SQL errors via CONTINUE or EXIT HANDLER, and walk InputExceptionList for the deepest root cause. |
| 241 | `topic-241` | **Procedures, Functions & Shared Library Reuse** | Beginner | [`241-esql-procedures-and-functions.md`](content/part6-esql/241-esql-procedures-and-functions.md) | Modularize ESQL with CREATE FUNCTION and CREATE PROCEDURE, IN/OUT/INOUT parameters, Shared Library schemas (PATH), and built-in flow variables. |
| 242 | `topic-242` | **Transport Headers: MQMD, MQRFH2 & HTTP** | Beginner | [`242-esql-headers-mqmd-mqrfh2-http.md`](content/part6-esql/242-esql-headers-mqmd-mqrfh2-http.md) | Read and modify MQMD correlation IDs/expiry, custom MQRFH2.usr properties, and HTTPInputHeader/HTTPResponseHeader fields in ESQL. |
| 243 | `topic-243` | **ASBITSTREAM & PARSE: Tree ↔ BLOB & Text** | Intermediate | [`243-esql-asbitstream-and-parse.md`](content/part6-esql/243-esql-asbitstream-and-parse.md) | Serialize a logical message tree into raw BLOB/string bytes with ASBITSTREAM(), and parse embedded XML or JSON strings back into a tree using PARSE(). |
| 244 | `topic-244` | **Production Best Practices & Performance** | Intermediate | [`244-esql-production-best-practices.md`](content/part6-esql/244-esql-production-best-practices.md) | Six production habits that keep ACE integrations fast, thread-safe, and secure: REFERENCE loops, COALESCE, Compute mode, BEGIN ATOMIC, secret hygiene, and Shared Library reuse. |
| 245 | `topic-245` | **Quick Reference Cheat Sheet** | Beginner | [`245-esql-cheat-sheet.md`](content/part6-esql/245-esql-cheat-sheet.md) | One-page ESQL cheat sheet organized by Read, Build, Control, Errors & Best Practices — covering navigation, tree mutation, SELECT, dates, PASSTHRU, PROPAGATE, and handlers. |

### Section 47: Tasks (Topics 246–253, 8 topics)

| # | Topic ID | Title | Level | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 246 | `topic-246` | **Task 1: Convert an XML Order to JSON** | Beginner | [`246-esql-task-1-xml-to-json.md`](content/part6-esql/246-esql-task-1-xml-to-json.md) | Solved ACE task: convert an incoming MQ XML order (with attribute id and repeating Item elements) into a typed JSON object with an items array. |
| 247 | `topic-247` | **Task 2: Total & Aggregate Paid Transactions** | Beginner | [`247-esql-task-2-aggregate-transactions.md`](content/part6-esql/247-esql-task-2-aggregate-transactions.md) | Solved ACE task: iterate a JSON transaction array with REFERENCE/MOVE and compute total count, PAID sum, and largest amount. |
| 248 | `topic-248` | **Task 3: Mask a Card Number & Reformat Dates** | Beginner | [`248-esql-task-3-mask-card-and-dates.md`](content/part6-esql/248-esql-task-3-mask-card-and-dates.md) | Solved ACE task: mask a PAN keeping first 6 and last 4 digits (LEFT/REPLICATE/RIGHT), convert dd/MM/yyyy to ISO yyyy-MM-dd, and format CURRENT_TIMESTAMP. |
| 249 | `topic-249` | **Task 4: Split a Batch & Route Each Record** | Intermediate | [`249-esql-task-4-split-and-route-batch.md`](content/part6-esql/249-esql-task-4-split-and-route-batch.md) | Solved ACE task: split a batch JSON array into individual messages and route VIP records to 'out1' and all others to 'out' using PROPAGATE TO TERMINAL. |
| 250 | `topic-250` | **Task 5: Enrich a Request from a Database (HTTP 404)** | Intermediate | [`250-esql-task-5-database-lookup-enrich.md`](content/part6-esql/250-esql-task-5-database-lookup-enrich.md) | Solved ACE task: look up a customer by ID using parameterized PASSTHRU, return enriched JSON on hit, or set HTTP 404 via OutputLocalEnvironment on miss. |
| 251 | `topic-251` | **Task 6: Validate Input & Return a Clean HTTP 400 Error** | Intermediate | [`251-esql-task-6-validate-and-clean-error.md`](content/part6-esql/251-esql-task-6-validate-and-clean-error.md) | Solved ACE task: validate missing email with THROW USER EXCEPTION MESSAGE 2951 and walk InputExceptionList in the Catch path to return HTTP 400 JSON. |
| 252 | `topic-252` | **Bonus Task: Transform a JSON Order to XMLNSC** | Beginner | [`252-esql-json-to-xml-example.md`](content/part6-esql/252-esql-json-to-xml-example.md) | End-to-end solved Compute node example converting an incoming JSON order (with array items) into XMLNSC with an id attribute, Lines wrapper, and rounded total. |
| 253 | `topic-253` | **Practice Exercises (6 Hands-On Challenges)** | Intermediate | [`253-esql-practice-exercises.md`](content/part6-esql/253-esql-practice-exercises.md) | Six real-world ESQL exercises to solve on your own — covering XML namespaces, grouping totals, Egyptian mobile validation, Filter nodes, SHARED ROW DB caching, and ExceptionList JSON — each with a click-to-reveal solution. |

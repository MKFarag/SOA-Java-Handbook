# ACE & MQ Section — Complete Implemented Inventory

> Comprehensive index of everything currently implemented in **Part 5: ACE & MQ** (consolidated into **12 reference sections** and **56 non-redundant topics** `#131–#186` with legacy topic ID aliases preserved, plus Task Log items and related **Part 6: ESQL**).

---

## 1. High-Level Status Summary

| Area | Status | Count / Details |
| :--- | :--- | :--- |
| **Curriculum Part** | Implemented | `Part 5: ACE & MQ` (Sections **1–12**, Order **#131–#186**) |
| **Total Topics (Part 5)** | Implemented | **56 topics** (49 Beginner, 7 Intermediate) |
| **Task Log (Hands-On Tasks)** | Implemented | **1 task** in `content/tasks/ace-mq/` |
| **Visual Assets** | Implemented | **47 files** in `public/images/ace/` (**40** PNG screenshots + **7** SVG diagrams) |
| **Related Part 6: ESQL** | Implemented (Separate Part) | **34 topics** (Topics **220–253** across Sections **45–47**) |
| **Milestone Challenges** | Not Implemented for Part 5/6 | `src/data/challenges.ts` covers Sections **1–30** only |
| **Capstone Project** | Not Implemented for Part 5/6 | `src/data/capstoneProjects.ts` covers Parts **1–3** only |
| **Verification Script** | Implemented | [`scripts/verify-ace-mq.mjs`](scripts/verify-ace-mq.mjs) (audits all **90** ACE & ESQL topics at 360px mobile & images) |

---

## 2. Section Breakdown (Part 5: ACE & MQ)

| Sec # | Section Title | Order Range | Count | Focus |
| :--- | :--- | :--- | :--- | :--- |
| **1** | [ACE & MQ Architecture & Environment](#section-1-ace-mq-architecture-environment) | #131–134 | 4 | ACE runtime hierarchy, IBM MQ vs ACE role boundaries, terminology glossary, CLI initialization, and startup/shutdown sequence. |
| **2** | [ACE Toolkit, Applications, Libraries & Policies](#section-2-ace-toolkit-applications-libraries-policies) | #135–139 | 5 | ACE Toolkit setup and workbench panels, Application projects, Static vs Shared Libraries, Subflows, and Policy Projects. |
| **3** | [Message Flows & Execution Model](#section-3-message-flows-execution-model) | #140–145 | 6 | Message flow creation and wiring, lifecycle and transactions, terminals and error handling, message domains, Flow Exerciser, and flow patterns. |
| **4** | [Transformation, Routing & Flow Control Nodes](#section-4-transformation-routing-flow-control-nodes) | #146–154 | 9 | Mapping, Compute, JavaCompute, ResetContentDescriptor, Route/Filter/RouteToLabel, FlowOrder, TryCatch/Throw/Trace, and Aggregation nodes. |
| **5** | [Transport & Integration Nodes (MQ, HTTP & File)](#section-5-transport-integration-nodes-mq-http-file) | #155–158 | 4 | IBM MQ nodes (MQInput, MQOutput, MQGet, MQReply), HTTP nodes (HTTPInput, HTTPReply, HTTPRequest), REST API Projects (OpenAPI/Swagger, RESTRequest), and File nodes. |
| **6** | [ACE–IBM MQ Connectivity](#section-6-ace-ibm-mq-connectivity) | #159–160 | 2 | Local Bindings vs Client Mode, linking Integration Nodes with -q, direct node properties, and MQEndpoint policies. |
| **7** | [Integration Nodes & Integration Servers](#section-7-integration-nodes-integration-servers) | #161–165 | 5 | Integration Node lifecycle, mqsilist inspection, runtime properties, Managed Integration Servers, and Independent Servers with server.conf.yaml. |
| **8** | [BAR Packaging, Deployment & Runtime Control](#section-8-bar-packaging-deployment-runtime-control) | #166–169 | 4 | Package, inspect, override, and deploy BAR files, control running flows, reload credentials, and ACE CLI quick reference. |
| **9** | [IBM MQ Queue Managers & Queues](#section-9-ibm-mq-queue-managers-queues) | #170–174 | 5 | Core MQ objects, runmqsc admin shell, Queue Manager lifecycle, local queue management, queue status monitoring, and safety queues. |
| **10** | [IBM MQ Networking, Security & Message Testing](#section-10-ibm-mq-networking-security-message-testing) | #175–178 | 4 | TCP listeners, SVRCONN client channels, CHLAUTH/setmqaut channel security, amqs sample testing tools, and MQ CLI quick reference. |
| **11** | [Database Connectivity (SQL Server, ODBC & JDBC)](#section-11-database-connectivity-sql-server-odbc-jdbc) | #179–182 | 4 | Choosing ODBC vs JDBC in ACE, Windows 64-bit ODBC DSN and Linux odbc.ini setup, mqsisetdbparms credentials, mqsicvp verification, and JDBCProviders. |
| **12** | [Monitoring, Tracing & Troubleshooting](#section-12-monitoring-tracing-troubleshooting) | #183–186 | 4 | ACE Web UI monitoring, User/Service trace capture and log formatting, BIP error codes, MQRC reason codes, and AMQERR01.LOG analysis. |

---

## 3. All Implemented Topics in Part 5: ACE & MQ (Order #131–#186)

### Section 1: ACE & MQ Architecture & Environment
- **Order Range:** #131–134 (**4** topics)
- **Overview:** ACE runtime hierarchy, IBM MQ vs ACE role boundaries, terminology glossary, CLI initialization, and startup/shutdown sequence.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 131 | `topic-133` | **ACE & IBM MQ Architecture and Role Boundaries** | Beginner (3 min read) | `ACE & IBM MQ Architecture` | [`133-ace-machine-hierarchy.md`](content/part5-ace-mq/133-ace-machine-hierarchy.md) | Understand the ACE container hierarchy (Node, Server, Application, Flow) and how IBM MQ and ACE split responsibilities. |
| 132 | `topic-134` | **ACE & IBM MQ Terminology Glossary** | Beginner (2 min read) | `ACE & MQ Glossary` | [`134-ace-quick-glossary.md`](content/part5-ace-mq/134-ace-quick-glossary.md) | Plain-English translation of every IBM ACE and IBM MQ term you will see in tutorials, commands, and errors. |
| 133 | `topic-174` | **Initialize ACE CLI Environment and Fix 'mqsi' Not Recognized (mqsiprofile)** | Beginner (3 min read) | `mqsiprofile` | [`174-mqsiprofile-and-command-console.md`](content/part5-ace-mq/174-mqsiprofile-and-command-console.md) | Load the ACE CLI environment with mqsiprofile (CMD, PowerShell, Linux, or ACE Console) and resolve 'mqsi' command not found errors. |
| 134 | `topic-176` | **Start and Stop IBM MQ and ACE in Sequence (strmqm, mqsistart)** | Beginner (3 min read) | `strmqm & mqsistart` | [`176-real-session-startup-walkthrough.md`](content/part5-ace-mq/176-real-session-startup-walkthrough.md) | Copy-paste startup sequence from zero to running Queue Manager, Integration Node, Integration Server, and queue test. |

### Section 2: ACE Toolkit, Applications, Libraries & Policies
- **Order Range:** #135–139 (**5** topics)
- **Overview:** ACE Toolkit setup and workbench panels, Application projects, Static vs Shared Libraries, Subflows, and Policy Projects.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 135 | `topic-131` | **ACE Toolkit Setup, Workspace, and Workbench Panels** | Beginner (3 min read) | `ACE Toolkit & Panels` | [`131-ace-first-time-launch.md`](content/part5-ace-mq/131-ace-first-time-launch.md) | Launch ACE Toolkit, choose a workspace, and navigate the 4 main panels in the Integration Development perspective. |
| 136 | `topic-135` | **Create an ACE Application Project** | Beginner (2 min read) | `New Application` | [`135-create-first-application.md`](content/part5-ace-mq/135-create-first-application.md) | Create an Application container in the ACE Toolkit to isolate and organize your message flows. |
| 137 | `topic-136` | **Static vs Shared Libraries: Compare, Create, and Reference** | Beginner (4 min read) | `Static & Shared Libraries` | [`136-static-vs-shared-library.md`](content/part5-ace-mq/136-static-vs-shared-library.md) | Compare Static vs. Shared Libraries, create and link libraries to Applications, and follow deploy order and Broker Schema rules. |
| 138 | `topic-138` | **Subflows (.subflow): Reusable Flow Blocks** | Beginner (2 min read) | `Subflow (.subflow)` | [`138-subflows-reusable-blocks.md`](content/part5-ace-mq/138-subflows-reusable-blocks.md) | Bundle repeated nodes like audit logging or error handling into a reusable .subflow block. |
| 139 | `topic-139` | **Policy Projects and Resource Packaging Rules** | Beginner (2 min read) | `Policy Project` | [`139-policy-projects-and-packaging-rules.md`](content/part5-ace-mq/139-policy-projects-and-packaging-rules.md) | Keep environment settings (DEV/UAT/PROD hosts, queues, URLs) out of your flow using Policy Projects. |

### Section 3: Message Flows & Execution Model
- **Order Range:** #140–145 (**6** topics)
- **Overview:** Message flow creation and wiring, lifecycle and transactions, terminals and error handling, message domains, Flow Exerciser, and flow patterns.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 140 | `topic-140` | **Message Flows (.msgflow): Architecture, Creation, and Wiring** | Beginner (4 min read) | `Message Flow (.msgflow)` | [`140-what-is-a-message-flow.md`](content/part5-ace-mq/140-what-is-a-message-flow.md) | Understand .msgflow architecture, create a flow, drag Palette nodes, wire terminals, and save cleanly. |
| 141 | `topic-142` | **Message Execution Lifecycle, Logical Trees, and Transactions** | Beginner (2 min read) | `Message Assembly & Transactions` | [`142-life-of-one-message.md`](content/part5-ace-mq/142-life-of-one-message.md) | Trace what ACE does internally from the millisecond a message arrives to commit or rollback. |
| 142 | `topic-146` | **Node Terminals and Flow Error Handling (Failure, Catch, TryCatch)** | Beginner (3 min read) | `Terminals, TryCatch & Catch` | [`146-flow-error-handling-trycatch-terminals.md`](content/part5-ace-mq/146-flow-error-handling-trycatch-terminals.md) | Wire In, Out, Failure, Catch, and Alternate terminals and handle flow errors using rollback, Input Catch, or TryCatch nodes. |
| 143 | `topic-144` | **Message Domains and Parsers (JSON, XMLNSC, DFDL, BLOB, MIME, SOAP)** | Beginner (2 min read) | `Message Domain Parser` | [`144-message-domains-parsers.md`](content/part5-ace-mq/144-message-domains-parsers.md) | Choose the right Input Message Domain parser so ACE can read JSON, XML, CSV, fixed-width files, or raw binary. |
| 144 | `topic-145` | **Test and Inspect Flows with Flow Exerciser** | Beginner (2 min read) | `Flow Exerciser` | [`145-test-with-flow-exerciser.md`](content/part5-ace-mq/145-test-with-flow-exerciser.md) | Deploy, send a test message, and click green wires and blue envelopes to inspect live message trees inside your flow. |
| 145 | `topic-148` | **Common Message Flow Patterns and Transport Selection (HTTP vs MQ vs File)** | Beginner (2 min read) | `HTTP vs MQ vs File` | [`148-flow-patterns-cheat-sheet.md`](content/part5-ace-mq/148-flow-patterns-cheat-sheet.md) | Learn the 5 real-world ACE flow patterns and pick between HTTP, IBM MQ, and File transport. |

### Section 4: Transformation, Routing & Flow Control Nodes
- **Order Range:** #146–154 (**9** topics)
- **Overview:** Mapping, Compute, JavaCompute, ResetContentDescriptor, Route/Filter/RouteToLabel, FlowOrder, TryCatch/Throw/Trace, and Aggregation nodes.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 146 | `topic-149` | **Choose a Transformation Node (Mapping vs Compute vs JavaCompute)** | Beginner (2 min read) | `Mapping vs Compute vs JavaCompute` | [`149-transformation-nodes-decision.md`](content/part5-ace-mq/149-transformation-nodes-decision.md) | Quick decision table for choosing between Mapping, Compute (ESQL), and JavaCompute in App Connect Enterprise. |
| 147 | `topic-150` | **Mapping Node (.map): Visual Graphical Data Mapping** | Beginner (3 min read) | `Mapping Node (.map)` | [`150-mapping-node-visual-transform.md`](content/part5-ace-mq/150-mapping-node-visual-transform.md) | Create a Graphical Data Map (.map) to drag fields from input schema to output schema without writing ESQL. |
| 148 | `topic-151` | **Compute Node: Transform Messages with ESQL** | Beginner (3 min read) | `Compute` | [`151-compute-node-esql-transform.md`](content/part5-ace-mq/151-compute-node-esql-transform.md) | Write clean ESQL code in a Compute node to build messages, edit headers, query databases, and split outputs. |
| 149 | `topic-152` | **JavaCompute Node: Use Java Libraries & Custom Logic** | Intermediate (2 min read) | `JavaCompute` | [`152-javacompute-node-java-transform.md`](content/part5-ace-mq/152-javacompute-node-java-transform.md) | Run standard Java code inside your message flow when you need Java libraries, regex, or cryptography. |
| 150 | `topic-153` | **ResetContentDescriptor Node: Switch Message Domain Mid-Flow** | Beginner (2 min read) | `ResetContentDescriptor` | [`153-resetcontentdescriptor-switch-parser.md`](content/part5-ace-mq/153-resetcontentdescriptor-switch-parser.md) | Change the Message Domain (for example BLOB to JSON or XMLNSC) mid-flow with zero ESQL. |
| 151 | `topic-163` | **Routing Nodes: Route, Filter, RouteToLabel, and Label** | Beginner (3 min read) | `Route, Filter, RouteToLabel & Label` | [`163-route-vs-filter-node.md`](content/part5-ace-mq/163-route-vs-filter-node.md) | Branch messages visually with Route (XPath), ESQL Filter, or dynamic jump routing using RouteToLabel and Label nodes. |
| 152 | `topic-147` | **FlowOrder Node: Enforce Sequential Branch Execution Order** | Beginner (2 min read) | `FlowOrder` | [`147-floworder-control-execution-order.md`](content/part5-ace-mq/147-floworder-control-execution-order.md) | Guarantee whether Branch 1 finishes completely before Branch 2 starts when splitting one wire. |
| 153 | `topic-165` | **TryCatch, Throw, and Trace Nodes: Error Control and Debug Logging** | Beginner (2 min read) | `TryCatch, Throw & Trace` | [`165-trycatch-throw-and-trace-nodes.md`](content/part5-ace-mq/165-trycatch-throw-and-trace-nodes.md) | Catch local errors with TryCatch, fail explicitly with Throw, and write quick debug logs using Trace. |
| 154 | `topic-166` | **Aggregation Nodes (AggregateControl, Request, Reply): Fan-Out / Fan-In** | Intermediate (2 min read) | `AggregateControl, AggregateRequest & AggregateReply` | [`166-aggregation-nodes-fan-out-in.md`](content/part5-ace-mq/166-aggregation-nodes-fan-out-in.md) | Call 2 or more backend services in parallel and combine their replies into one message with Aggregation nodes. |

### Section 5: Transport & Integration Nodes (MQ, HTTP & File)
- **Order Range:** #155–158 (**4** topics)
- **Overview:** IBM MQ nodes (MQInput, MQOutput, MQGet, MQReply), HTTP nodes (HTTPInput, HTTPReply, HTTPRequest), REST API Projects (OpenAPI/Swagger, RESTRequest), and File nodes.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 155 | `topic-154` | **IBM MQ Nodes: MQInput, MQOutput, MQGet, and MQReply** | Beginner (5 min read) | `MQInput, MQOutput, MQGet & MQReply` | [`154-mq-nodes-overview.md`](content/part5-ace-mq/154-mq-nodes-overview.md) | Configure and compare all 4 IBM MQ nodes: MQInput (trigger), MQOutput (static/dynamic send), MQGet (mid-flow read), and MQReply (ReplyToQ). |
| 156 | `topic-159` | **HTTP & REST Nodes: HTTPInput, HTTPReply, and HTTPRequest** | Beginner (4 min read) | `HTTPInput, HTTPReply & HTTPRequest` | [`159-httpinput-and-httpreply-nodes.md`](content/part5-ace-mq/159-httpinput-and-httpreply-nodes.md) | Expose HTTP/REST endpoints with HTTPInput and HTTPReply and call external REST APIs mid-flow with HTTPRequest. |
| 157 | `topic-254` | **ACE REST API Projects (OpenAPI/Swagger), Subflows, and RESTRequest Nodes** | Intermediate (4 min read) | `REST API Project, RESTRequest & RESTAsyncRequest` | [`254-ace-rest-api-openapi-swagger.md`](content/part5-ace-mq/254-ace-rest-api-openapi-swagger.md) | Build contract-first REST API Projects from OpenAPI/Swagger specs with operation subflows, read REST parameters in ESQL, and call external APIs with RESTRequest and RESTAsyncRequest. |
| 158 | `topic-161` | **File Nodes: FileInput, FileOutput, and FileRead** | Beginner (3 min read) | `FileInput, FileOutput & FileRead` | [`161-fileinput-node.md`](content/part5-ace-mq/161-fileinput-node.md) | Poll folders with FileInput, write and stage files with FileOutput (Finish File), and read lookup files mid-flow with FileRead. |

### Section 6: ACE–IBM MQ Connectivity
- **Order Range:** #159–160 (**2** topics)
- **Overview:** Local Bindings vs Client Mode, linking Integration Nodes with -q, direct node properties, and MQEndpoint policies.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 159 | `topic-168` | **MQ Transport Modes and Direct Queue Manager Connectivity (LOCAL vs CLIENT, -q)** | Beginner (4 min read) | `LOCAL vs CLIENT & mqsicreatebroker -q` | [`168-link-node-to-queue-manager.md`](content/part5-ace-mq/168-link-node-to-queue-manager.md) | Compare Local Bindings vs. Client Mode, link an Integration Node with mqsicreatebroker -q, and configure direct MQ node properties. |
| 160 | `topic-170` | **Connect MQ Nodes via MQEndpoint Policy (Setup & Decision Matrix)** | Beginner (4 min read) | `MQEndpoint Policy` | [`170-connect-by-mqendpoint-policy.md`](content/part5-ace-mq/170-connect-by-mqendpoint-policy.md) | Create an MQEndpoint Policy Project for multi-environment MQ connectivity and decide between direct QMGR names and policies. |

### Section 7: Integration Nodes & Integration Servers
- **Order Range:** #161–165 (**5** topics)
- **Overview:** Integration Node lifecycle, mqsilist inspection, runtime properties, Managed Integration Servers, and Independent Servers with server.conf.yaml.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 161 | `topic-178` | **Integration Node Lifecycle (mqsicreatebroker, mqsistart, mqsistop, mqsideletebroker)** | Beginner (3 min read) | `mqsicreatebroker, mqsistart, mqsistop & mqsideletebroker` | [`178-mqsicreatebroker-and-mqsideletebroker.md`](content/part5-ace-mq/178-mqsicreatebroker-and-mqsideletebroker.md) | Create, start, stop (graceful or immediate -i), and delete ACE Integration Nodes with mqsicreatebroker, mqsistart, mqsistop, and mqsideletebroker. |
| 162 | `topic-177` | **List and Inspect Integration Nodes, Servers, and Applications (mqsilist)** | Beginner (2 min read) | `mqsilist` | [`177-mqsilist-inspect-nodes-servers.md`](content/part5-ace-mq/177-mqsilist-inspect-nodes-servers.md) | List all Integration Nodes, managed Integration Servers, deployed Applications, and live Message Flow statuses. |
| 163 | `topic-180` | **Inspect and Modify Runtime Properties (mqsireportproperties, mqsichangeproperties)** | Intermediate (3 min read) | `mqsireportproperties & mqsichangeproperties` | [`180-integration-node-properties.md`](content/part5-ace-mq/180-integration-node-properties.md) | Inspect and modify live ACE Node and Server properties (HTTPConnector, ComIbmJVMManager, BrokerRegistry) with mqsireportproperties and mqsichangeproperties. |
| 164 | `topic-182` | **Managed Integration Servers: Architecture and Lifecycle Commands** | Beginner (4 min read) | `mqsicreateexecutiongroup, mqsistart -e, mqsistop -e & mqsideleteexecutiongroup` | [`182-integration-servers-managed.md`](content/part5-ace-mq/182-integration-servers-managed.md) | Understand Managed Integration Server isolation and create, start, stop, or delete servers with mqsicreateexecutiongroup, mqsistart/mqsistop -e, and mqsideleteexecutiongroup. |
| 165 | `topic-186` | **Independent Integration Servers and server.conf.yaml Configuration** | Beginner (4 min read) | `mqsicreateworkdir, IntegrationServer & server.conf.yaml` | [`186-independent-integration-server.md`](content/part5-ace-mq/186-independent-integration-server.md) | Create and launch a standalone Independent Integration Server with mqsicreateworkdir and IntegrationServer, and configure it via server.conf.yaml. |

### Section 8: BAR Packaging, Deployment & Runtime Control
- **Order Range:** #166–169 (**4** topics)
- **Overview:** Package, inspect, override, and deploy BAR files, control running flows, reload credentials, and ACE CLI quick reference.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 166 | `topic-188` | **BAR Packaging, Inspection, and Environment Overrides (ibmint package, mqsireadbar, mqsiapplybaroverride)** | Beginner (4 min read) | `ibmint package, mqsireadbar & mqsiapplybaroverride` | [`188-bar-packaging-and-ibmint.md`](content/part5-ace-mq/188-bar-packaging-and-ibmint.md) | Package Applications, Libraries, and Policies into BAR files (Toolkit or ibmint package), inspect keys with mqsireadbar, and apply overrides with mqsiapplybaroverride. |
| 167 | `topic-190` | **Deploy and Remove BAR Applications (mqsideploy)** | Beginner (2 min read) | `mqsideploy` | [`190-mqsideploy-command.md`](content/part5-ace-mq/190-mqsideploy-command.md) | Deploy a .bar file from the CLI onto a managed server or an Independent Integration Server (or delete deployed apps). |
| 168 | `topic-191` | **Control Message Flows and Reload Servers (mqsistartmsgflow, mqsistopmsgflow, mqsireload)** | Beginner (3 min read) | `mqsistartmsgflow, mqsistopmsgflow & mqsireload` | [`191-mqsistartmsgflow-and-stopmsgflow.md`](content/part5-ace-mq/191-mqsistartmsgflow-and-stopmsgflow.md) | Start and stop individual Message Flows or Applications with mqsistartmsgflow/mqsistopmsgflow and reload servers or credentials with mqsireload. |
| 169 | `topic-196` | **ACE CLI Commands Quick Reference** | Beginner (2 min read) | `ACE CLI Reference` | [`196-ace-commands-cheat-sheet.md`](content/part5-ace-mq/196-ace-commands-cheat-sheet.md) | One-page copy-paste reference for every daily ACE CLI command covering Nodes, Servers, BARs, Flows, and Trace. |

### Section 9: IBM MQ Queue Managers & Queues
- **Order Range:** #170–174 (**5** topics)
- **Overview:** Core MQ objects, runmqsc admin shell, Queue Manager lifecycle, local queue management, queue status monitoring, and safety queues.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 170 | `topic-197` | **IBM MQ Core Objects and the runmqsc Admin Shell** | Beginner (3 min read) | `runmqsc & MQ Objects` | [`197-runmqsc-and-mqsc-basics.md`](content/part5-ace-mq/197-runmqsc-and-mqsc-basics.md) | Understand the 4 core IBM MQ objects (QMGR, Queue, Listener, Channel) and execute interactive or piped MQSC commands with runmqsc. |
| 171 | `topic-199` | **Queue Manager Lifecycle and Status (crtmqm, strmqm, endmqm, dltmqm, dspmq, dspmqver)** | Beginner (4 min read) | `crtmqm, strmqm, endmqm, dltmqm, dspmq & dspmqver` | [`199-crtmqm-create-queue-manager.md`](content/part5-ace-mq/199-crtmqm-create-queue-manager.md) | Create, start, stop, delete, and check status/version of IBM MQ Queue Managers using crtmqm, strmqm, endmqm, dltmqm, dspmq, and dspmqver. |
| 172 | `topic-202` | **Local Queue Management (DEFINE, DISPLAY, ALTER, CLEAR, DELETE QLOCAL)** | Beginner (4 min read) | `DEFINE, DISPLAY, ALTER, CLEAR & DELETE QLOCAL` | [`202-define-qlocal-create-queue.md`](content/part5-ace-mq/202-define-qlocal-create-queue.md) | Create, inspect, modify, empty, and delete IBM MQ local queues using DEFINE QLOCAL, DISPLAY QLOCAL, ALTER QLOCAL, CLEAR QLOCAL, and DELETE QLOCAL. |
| 173 | `topic-205` | **Monitor Queue Depth and Active Handles (DISPLAY QSTATUS)** | Intermediate (2 min read) | `DISPLAY QSTATUS` | [`205-display-qstatus-monitor-queues.md`](content/part5-ace-mq/205-display-qstatus-monitor-queues.md) | Diagnose stuck queues by checking live open readers (IPPROCS), writers (OPPROCS), and exact connected PIDs with TYPE(HANDLE). |
| 174 | `topic-206` | **Configure Dead-Letter, Backout, and Alias Queues (DEADQ, BOQNAME, DEFINE QALIAS)** | Intermediate (2 min read) | `DEADQ, BOQNAME & DEFINE QALIAS` | [`206-dead-letter-and-alias-queues.md`](content/part5-ace-mq/206-dead-letter-and-alias-queues.md) | Set up a Dead-Letter Queue + Backout Queue to capture poison messages, and create QALIAS shortcuts. |

### Section 10: IBM MQ Networking, Security & Message Testing
- **Order Range:** #175–178 (**4** topics)
- **Overview:** TCP listeners, SVRCONN client channels, CHLAUTH/setmqaut channel security, amqs sample testing tools, and MQ CLI quick reference.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 175 | `topic-207` | **Configure and Manage MQ Listeners (DEFINE LISTENER, DISPLAY LSSTATUS)** | Beginner (3 min read) | `DEFINE LISTENER & DISPLAY LSSTATUS` | [`207-mq-listeners-port-1414.md`](content/part5-ace-mq/207-mq-listeners-port-1414.md) | Open a TCP/IP listening port (default 1414) on your Queue Manager, discover active or custom listener ports, and alter ports safely. |
| 176 | `topic-208` | **Server-Connection Channels (SVRCONN) and Channel Authentication (CHLAUTH, setmqaut)** | Beginner (3 min read) | `DEFINE CHANNEL(SVRCONN), SET CHLAUTH & setmqaut` | [`208-mq-server-connection-channels.md`](content/part5-ace-mq/208-mq-server-connection-channels.md) | Define and monitor SVRCONN client channels and configure IBM MQ channel authentication and permissions using CHLAUTH, CONNAUTH, and setmqaut. |
| 177 | `topic-210` | **Test, Consume, and Browse MQ Queues from CLI (amqsput, amqsget, amqsbcg)** | Beginner (4 min read) | `amqsput, amqsget & amqsbcg` | [`210-amqsput-send-test-message.md`](content/part5-ace-mq/210-amqsput-send-test-message.md) | Send test messages with amqsput, consume messages with amqsget, and browse payloads and MQMD headers non-destructively with amqsbcg. |
| 178 | `topic-214` | **IBM MQ CLI Commands Quick Reference** | Beginner (2 min read) | `IBM MQ CLI Reference` | [`214-mq-commands-cheat-sheet.md`](content/part5-ace-mq/214-mq-commands-cheat-sheet.md) | One-page copy-paste reference for all IBM MQ OS commands, runmqsc object commands, and amqs sample testing tools. |

### Section 11: Database Connectivity (SQL Server, ODBC & JDBC)
- **Order Range:** #179–182 (**4** topics)
- **Overview:** Choosing ODBC vs JDBC in ACE, Windows 64-bit ODBC DSN and Linux odbc.ini setup, mqsisetdbparms credentials, mqsicvp verification, and JDBCProviders.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 179 | `topic-215` | **ODBC vs JDBC in ACE and SQL Server Network Prerequisites** | Beginner (2 min read) | `ODBC vs JDBC` | [`215-odbc-vs-jdbc-in-ace.md`](content/part5-ace-mq/215-odbc-vs-jdbc-in-ace.md) | Know when ACE needs an ODBC Data Source (Compute, Database, Filter) versus a JDBC Providers Policy (Mapping, JavaCompute). |
| 180 | `topic-216` | **Connect ACE to SQL Server on Windows (64-bit ODBC)** | Beginner (3 min read) | `odbcad32.exe (64-bit)` | [`216-sql-server-odbc-windows-64bit.md`](content/part5-ace-mq/216-sql-server-odbc-windows-64bit.md) | Complete step-by-step guide to creating a 64-bit System DSN in Windows so IBM ACE can connect to Microsoft SQL Server. |
| 181 | `topic-217` | **Connect ACE to SQL Server on Linux (odbc.ini & ODBCINI)** | Beginner (3 min read) | `odbc.ini & ODBCINI` | [`217-sql-server-odbc-linux-odbcini.md`](content/part5-ace-mq/217-sql-server-odbc-linux-odbcini.md) | Configure odbc.ini, ACE's bundled DataDirect SQL Server driver (UKsqls95.so), and ODBCINI on Linux or containers. |
| 182 | `topic-218` | **Configure Database Credentials, Verify with mqsicvp, and Query SQL Server** | Beginner (3 min read) | `mqsisetdbparms & mqsicvp` | [`218-sql-server-credentials-mqsicvp-test.md`](content/part5-ace-mq/218-sql-server-credentials-mqsicvp-test.md) | Bind SQL Server login credentials with mqsisetdbparms, test live with mqsicvp, query SQL Server from ESQL, or configure JDBCProviders. |

### Section 12: Monitoring, Tracing & Troubleshooting
- **Order Range:** #183–186 (**4** topics)
- **Overview:** ACE Web UI monitoring, User/Service trace capture and log formatting, BIP error codes, MQRC reason codes, and AMQERR01.LOG analysis.

| # | Topic ID | Title | Level | Command / Subject | Source File | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 183 | `topic-195` | **Monitor and Administer Flows with ACE Web UI and REST Admin Port** | Beginner (2 min read) | `ACE Web UI` | [`195-ace-web-ui-and-rest-admin.md`](content/part5-ace-mq/195-ace-web-ui-and-rest-admin.md) | Monitor flows, deploy BARs, and toggle User Trace directly from your web browser using the built-in ACE Web UI. |
| 184 | `topic-193` | **Capture, Extract, and Format ACE Trace Logs (mqsichangetrace, mqsireadlog, mqsiformatlog)** | Intermediate (3 min read) | `mqsichangetrace, mqsireadlog & mqsiformatlog` | [`193-mqsichangetrace-troubleshooting.md`](content/part5-ace-mq/193-mqsichangetrace-troubleshooting.md) | Enable and disable User or Service Trace with mqsichangetrace, export logs with mqsireadlog, and format readable traces with mqsiformatlog. |
| 185 | `topic-219` | **ACE BIP Info and Error Codes Reference (mqsiexplain)** | Beginner (3 min read) | `BIP Codes & mqsiexplain` | [`219-bip-codes-reference-directory.md`](content/part5-ace-mq/219-bip-codes-reference-directory.md) | Instant plain-English guide to every common IBM ACE BIP info and error code grouped by what you were doing when you saw it. |
| 186 | `topic-173` | **Troubleshoot IBM MQ Errors (MQRC Codes, AMQERR01.LOG, and mqrc)** | Beginner (3 min read) | `MQRC Codes, AMQERR01.LOG & mqrc` | [`173-common-mq-connection-errors.md`](content/part5-ace-mq/173-common-mq-connection-errors.md) | Diagnose common MQRC connection errors (2059, 2058, 2085, 2035, 2538), decode codes with mqrc, and locate AMQERR01.LOG on Windows and Linux. |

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
| **QA / Mobile Audit** | [`scripts/verify-ace-mq.mjs`](scripts/verify-ace-mq.mjs) | Playwright audit across all **90** ACE & ESQL topics for 360px overflow, tables, colors, and images |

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

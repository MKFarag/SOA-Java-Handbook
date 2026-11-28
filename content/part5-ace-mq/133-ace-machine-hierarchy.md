---
id: topic-133
slug: ace-machine-hierarchy
topicNumber: 131
title: "ACE & IBM MQ Architecture and Role Boundaries"
part: 'Part 5: ACE & MQ'
sectionNumber: 1
sectionTitle: 'ACE & MQ Architecture & Environment'
sectionDescription: "ACE runtime hierarchy, IBM MQ vs ACE role boundaries, terminology glossary, CLI initialization, and startup/shutdown sequence."
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Understand the ACE container hierarchy (Node, Server, Application, Flow) and how IBM MQ and ACE split responsibilities."
object: "ACE & MQ Architecture"
action: "Understand Hierarchy & Roles"
commandName: "ACE & IBM MQ Architecture"
synonyms:
  - "integration node vs integration server"
  - "broker vs execution group"
  - "ace hierarchy"
  - "architecture diagram"
  - "ibm mq vs ace"
  - "what is queue manager"
  - "mq explorer"
  - "difference between mq and ace"
---
# ACE & IBM MQ Architecture and Role Boundaries
Every command and screen in IBM App Connect Enterprise (ACE) follows one container hierarchy from the host operating system down to your message flow, while IBM MQ operates alongside it as the durable messaging backbone.

![Diagram showing Windows/Linux host containing Integration Node, Integration Server, Applications, Message Flows, and IBM MQ](/images/ace/diagram-ace-mq-architecture.svg)

---

## ACE Runtime Hierarchy (Outside In)

1. **Host Machine (Windows / Linux):** Runs IBM MQ and IBM ACE processes.
2. **Integration Node** *(formerly Broker)*: An optional manager on your machine (`<IntegrationNodeName>`). It can manage one or more Integration Servers and link to an IBM MQ Queue Manager.
3. **Integration Server** *(formerly Execution Group)*: The isolated runtime process that executes your flows. It can run **inside** an Integration Node or standalone as an **Independent Integration Server** without any Node.
4. **Application:** Your deployable container (`<ApplicationName>`) packaging flows, maps, schemas, and any static libraries together.
5. **Message Flow (`.msgflow`):** The pipeline of wired nodes inside an application that receives, transforms, and delivers messages.

| Setup | Command to Start | Best For |
| :--- | :--- | :--- |
| **Integration Node + Server** | `mqsistart <IntegrationNodeName>` | Traditional VMs running several servers managed together or via MQ link |
| **Independent Integration Server** | `IntegrationServer --work-dir ...` | Fast local dev, Docker containers, microservices (no Node required) |

> [!NOTE]
> Even though ACE v12 calls them **Integration Node** and **Integration Server**, legacy CLI commands retain older names: `mqsicreatebroker` (Node) and `mqsicreateexecutiongroup` (Server).

---

## IBM MQ vs. ACE Role Boundaries

**IBM MQ** and **IBM ACE** are separate products designed to work together like a **post office** and a **processing office**:

![IBM MQ Explorer showing local queues `<InputQueueName>` and `<OutputQueueName>` inside `<QueueManagerName>` with current queue depth](/images/ace/mq-explorer-queues-depth.png)

| Product | Role | Actual Job | Never Does |
| :--- | :--- | :--- | :--- |
| **IBM MQ** | Durable Mailbox / Post Office | Stores messages safely on disk in queues; guarantees **"once-and-only-once"** delivery even across server reboots | Does **not** transform JSON to XML or call REST APIs |
| **IBM ACE** | Sorting & Processing Worker | Reads messages from queues/HTTP/files, transforms schemas, queries DBs, routes, and delivers results | Does **not** act as a long-term durable queue store itself |

### Can You Run ACE Without IBM MQ?

**Yes.** Flows that only use `HTTPInput -> Mapping -> HTTPReply` or `FileInput -> FileOutput` do not require IBM MQ. As soon as a flow uses **`MQInput`**, **`MQOutput`**, **`MQGet`**, **`MQReply`**, or **Aggregation/Collector** nodes, ACE must connect to an **IBM MQ Queue Manager** (`<QueueManagerName>`).

---

**Next:** [ACE & IBM MQ Terminology Glossary →](#topic-134)

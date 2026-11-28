---
id: topic-182
slug: integration-servers-managed
topicNumber: 181
title: "Managed Integration Servers: Process Isolation and Architecture"
part: 'Part 5: ACE & MQ'
sectionNumber: 7
sectionTitle: 'Integration Nodes & Integration Servers'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Understand Integration Servers inside an Integration Node: isolated OS processes with their own JVM, HTTP ports, and apps."
object: "Managed Integration Server"
action: "Understand Isolation"
commandName: "Managed Integration Server"
synonyms:
  - "managed integration server"
  - "execution group vs integration server"
  - "dataflowengine process"
  - "server isolation ace"
---

# Managed Integration Servers: Process Isolation and Architecture

An **Integration Server** *(called Execution Group in older versions)* is an isolated OS worker process (`DataFlowEngine`) managed by an Integration Node.

![Integration Explorer showing Integration Servers running under an Integration Node](/images/ace/integration-explorer-nodes.png)

---

## Why Use Multiple Servers on One Node?

| Benefit | Real Example |
| :--- | :--- |
| **Crash Isolation** | If `<Server1Name>` runs out of memory, `<Server2Name>` stays completely unaffected |
| **Independent Restarts** | Restart or deploy to `<IntegrationServerName>` without dropping HTTP traffic on `<Server2Name>` |
| **Separate JVM & HTTP Ports** | Give `<IntegrationServerName>` port `7800` + 512MB RAM and `<Server2Name>` port `7801` + 2GB RAM |

---

For running standalone servers without an Integration Node, see [Create and Run an Independent Integration Server](#topic-186).

---

**Next:** [Create a Managed Integration Server (mqsicreateexecutiongroup) →](#topic-183)

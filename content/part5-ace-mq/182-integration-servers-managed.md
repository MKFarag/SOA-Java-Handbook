---
id: topic-182
slug: integration-servers-managed
topicNumber: 164
title: "Managed Integration Servers: Architecture and Lifecycle Commands"
part: 'Part 5: ACE & MQ'
sectionNumber: 7
sectionTitle: 'Integration Nodes & Integration Servers'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Understand Managed Integration Server isolation and create, start, stop, or delete servers with mqsicreateexecutiongroup, mqsistart/mqsistop -e, and mqsideleteexecutiongroup."
object: "Managed Integration Server"
action: "Create, Start, Stop & Delete"
commandName: "mqsicreateexecutiongroup, mqsistart -e, mqsistop -e & mqsideleteexecutiongroup"
synonyms:
  - "managed integration server"
  - "execution group vs integration server"
  - "dataflowengine process"
  - "server isolation ace"
  - "mqsicreateexecutiongroup"
  - "create integration server"
  - "add server to node"
  - "create execution group"
  - "start integration server"
  - "stop integration server"
  - "mqsistart -e"
  - "mqsistop -e"
  - "mqsideleteexecutiongroup"
  - "delete integration server"
  - "remove execution group"
---
# Managed Integration Servers: Architecture and Lifecycle Commands
A **Managed Integration Server** *(formerly Execution Group)* is an isolated OS worker process (`DataFlowEngine`) running inside an Integration Node. For standalone servers without an Integration Node, see [Independent Integration Servers and server.conf.yaml](#topic-186).

![Integration Explorer showing Integration Servers running under an Integration Node](/images/ace/integration-explorer-nodes.png)

---

## Why Run Multiple Managed Servers?

| Benefit | Real Example |
| :--- | :--- |
| **Crash Isolation** | If `<Server1Name>` runs out of memory, `<Server2Name>` stays unaffected |
| **Independent Restarts** | Restart or deploy to `<IntegrationServerName>` without interrupting HTTP traffic on `<Server2Name>` |
| **Separate JVM & Ports** | Assign `<IntegrationServerName>` port `7800` + 512MB RAM and `<Server2Name>` port `7801` + 2GB RAM |

---

## Managed Server Lifecycle Commands

### 1. Create a Managed Server (`mqsicreateexecutiongroup`)

The parent Integration Node **must be running** before adding a server (use `-i` and `-p` or a `.broker` file for remote nodes):

```bash
mqsistart <IntegrationNodeName>
mqsicreateexecutiongroup <IntegrationNodeName> -e <IntegrationServerName>
```

The new server starts automatically upon creation; confirm with `mqsilist <IntegrationNodeName>`.

### 2. Start & Stop One Server (`mqsistart -e`, `mqsistop -e`)

Restart one server without taking down the entire Integration Node:

```bash
mqsistop <IntegrationNodeName> -e <IntegrationServerName>
mqsistart <IntegrationNodeName> -e <IntegrationServerName>
```

<details data-type="output">
<summary>Expected Start/Stop Output</summary>

```text
BIP1285I: Integration server '<IntegrationServerName>' on integration node '<IntegrationNodeName>' has been stopped.
BIP1284I: Integration server '<IntegrationServerName>' on integration node '<IntegrationNodeName>' is running.
BIP8071I: Successful command completion.
```

</details>

> [!TIP]
> Verify right away with `mqsilist <IntegrationNodeName>` — if a server fails to come back up, check Windows Event Viewer / syslog or `netstat`/`ss` for port conflicts (`HTTPConnector` port already bound).

### 3. Delete a Managed Server (`mqsideleteexecutiongroup`)

```bash
# Integration Node <IntegrationNodeName> must be running
mqsideleteexecutiongroup <IntegrationNodeName> -e <IntegrationServerName>
```

> [!WARNING]
> Deleting a server **permanently removes all Applications, Libraries, and Policies deployed inside it** with no confirmation prompt. Add **`-w 60000`** (ms) if a busy server needs time to stop gracefully before deletion.

---

**Next:** [Independent Integration Servers and server.conf.yaml Configuration →](#topic-186)

---
id: topic-168
slug: link-node-to-queue-manager
topicNumber: 158
title: "MQ Transport Modes and Direct Queue Manager Connectivity (LOCAL vs CLIENT, -q)"
part: 'Part 5: ACE & MQ'
sectionNumber: 6
sectionTitle: 'ACE–IBM MQ Connectivity'
sectionDescription: "Local Bindings vs Client Mode, linking Integration Nodes with -q, direct node properties, and MQEndpoint policies."
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Compare Local Bindings vs. Client Mode, link an Integration Node with mqsicreatebroker -q, and configure direct MQ node properties."
object: "Direct MQ Connectivity"
action: "Link & Connect"
commandName: "LOCAL vs CLIENT & mqsicreatebroker -q"
synonyms:
  - "bindings mode vs client mode mq"
  - "local bindings mq"
  - "remote client mode mq"
  - "svrconn channel port 1414"
  - "mqsicreatebroker -q"
  - "default queue manager ace"
  - "associated queue manager"
  - "bip8018e"
  - "mq connection properties"
  - "local queue manager"
  - "mqinput queue manager name"
  - "connect by queue manager name"
---
# MQ Transport Modes and Direct Queue Manager Connectivity (LOCAL vs CLIENT, -q)
Before configuring MQ nodes directly, understand whether ACE connects over local shared memory or TCP/IP client sockets, and how Queue Managers are linked to Integration Nodes or individual nodes.

---

## 1. Local Bindings (`LOCAL`) vs. Client Mode (`CLIENT`)

| Feature | **Local Bindings Mode (`LOCAL`)** | **Client Mode (`CLIENT`)** |
| :--- | :--- | :--- |
| **Where MQ runs** | **Same OS machine** as ACE | **Anywhere** (same box or another server/container) |
| **Transport** | Direct inter-process shared memory (IPC) | TCP/IP socket (`host:1414` + `SVRCONN` channel) |
| **Needs MQ Listener & Channel?** | **No** | **Yes** (running Listener port + `SVRCONN` channel) |
| **Needs local MQ Server?** | Yes (full MQ server on same PC) | Only MQ client libraries *(built into ACE)* |

- **Docker / Cross-Container Rule:** Separate ACE and MQ containers do not share OS memory — always use **`CLIENT`** mode with hostname, port, and `SVRCONN` channel. ACE bundles IBM MQ client libraries natively.

---

## 2. Link an Integration Node to a Default Queue Manager (`-q`)

```bash
mqsicreatebroker <IntegrationNodeName> -q <QueueManagerName>
mqsistart <IntegrationNodeName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
BIP8071I: Successful command completion.
BIP8096I: Successful command initiation, check the system log to ensure that the component started without problem and that it continues to run without problem.
```

</details>

- Ensure `<QueueManagerName>` already exists locally; when `mqsistart <IntegrationNodeName>` runs, ACE auto-starts `<QueueManagerName>` if stopped or fails with `BIP8018E` if missing.
- Verify the link anytime with `mqsilist` (look for `with queue manager '<QueueManagerName>'`).

> [!WARNING]
> An **Independent Integration Server** has no Integration Node, so `-q` does not apply — instead use an **[`MQEndpoint` policy](#topic-170)** or set **`defaultQueueManager`** in [`server.conf.yaml`](#topic-186).

---

## 3. Direct MQ Connection Properties on Nodes

On `MQInput` or `MQOutput` -> **Properties -> MQ Connection**:

- **Local queue manager (empty name):** Uses the Node's `-q` default Queue Manager or `server.conf.yaml` `defaultQueueManager`.
- **Local queue manager (explicit `<QueueManagerName>`):** Connects via Local Bindings to that local Queue Manager.
- **MQ client connection properties:** Directly sets `Queue manager host name`, `Listener port number` (e.g., `1414`), and `Channel name`.

> [!WARNING]
> Hardcoding host IP, port, and channel inside `.msgflow` nodes requires rebuilding or overriding BAR files for UAT/PROD. For multi-environment flows, use **[Connect MQ Nodes via MQEndpoint Policy](#topic-170)** instead.

---

**Next:** [Connect MQ Nodes via MQEndpoint Policy (Setup & Decision Matrix) →](#topic-170)

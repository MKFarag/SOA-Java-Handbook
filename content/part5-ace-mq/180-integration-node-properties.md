---
id: topic-180
slug: integration-node-properties
topicNumber: 162
title: "Inspect and Modify Runtime Properties (mqsireportproperties, mqsichangeproperties)"
part: 'Part 5: ACE & MQ'
sectionNumber: 7
sectionTitle: 'Integration Nodes & Integration Servers'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 3 min read
shortDescription: "Inspect and modify live ACE Node and Server properties (HTTPConnector, ComIbmJVMManager, BrokerRegistry) with mqsireportproperties and mqsichangeproperties."
object: "Runtime Properties"
action: "Inspect & Modify"
commandName: "mqsireportproperties & mqsichangeproperties"
synonyms:
  - "mqsireportproperties"
  - "check http port ace"
  - "jvmheapsize mqsireportproperties"
  - "read node properties"
  - "mqsichangeproperties"
  - "change http port ace"
  - "jvmMaxHeapSize mqsichangeproperties"
  - "edit node config cli"
---
# Inspect and Modify Runtime Properties (mqsireportproperties, mqsichangeproperties)
Use **`mqsireportproperties`** to inspect runtime properties (HTTP listener ports, JVM heap limits, broker registry settings) and **`mqsichangeproperties`** to modify them.

---

## 1. Inspect Runtime Properties (`mqsireportproperties`)

```bash
# Check Node-wide HTTP listener & HTTPS settings
mqsireportproperties <IntegrationNodeName> -b httplistener -o HTTPConnector -a

# Check JVM heap size on server <IntegrationServerName>
mqsireportproperties <IntegrationNodeName> -e <IntegrationServerName> -o ComIbmJVMManager -a

# Check Node general info (WebAdmin port & linked QMGR)
mqsireportproperties <IntegrationNodeName> -o BrokerRegistry -a
```

<details data-type="output">
<summary>Expected Output (JVM Manager)</summary>

```text
ComIbmJVMManager
  uuid='ComIbmJVMManager'
  jvmMaxHeapSize='268435456'
  jvmMinHeapSize='33554432'
BIP8071I: Successful command completion.
```

</details>

> [!TIP]
> Always run `mqsireportproperties ... -a` **before** and **after** running `mqsichangeproperties` to copy exact property names and confirm your update persisted.

---

## 2. Modify Runtime Properties (`mqsichangeproperties`)

```bash
# Change server <IntegrationServerName> embedded HTTP port to 7808
mqsichangeproperties <IntegrationNodeName> -e <IntegrationServerName> -o HTTPConnector -n port -v 7808

# Increase JVM max heap to 1 GB on server <IntegrationServerName>
mqsichangeproperties <IntegrationNodeName> -e <IntegrationServerName> -o ComIbmJVMManager -n jvmMaxHeapSize -v 1073741824

# Restart server so changes take effect
mqsistop <IntegrationNodeName> -e <IntegrationServerName> && mqsistart <IntegrationNodeName> -e <IntegrationServerName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
BIP8071I: Successful command completion.
```

</details>

| Flag | Meaning | Example |
| :--- | :--- | :--- |
| **`-e <IntegrationServerName>`** | Target Integration Server (omit for Node-wide) | `-e <IntegrationServerName>` |
| **`-o`** | Object / component name | `-o HTTPConnector`, `-o ComIbmJVMManager` |
| **`-n`** | Property key name | `-n port` |
| **`-v`** | New value | `-v 7808` |

> [!NOTE]
> Most property changes (including `ComIbmJVMManager` and listener ports) require restarting the Integration Server or Node before taking effect.

---

**Next:** [Managed Integration Servers: Architecture and Lifecycle Commands →](#topic-182)

---
id: topic-177
slug: mqsilist-inspect-nodes-servers
topicNumber: 161
title: "List and Inspect Integration Nodes, Servers, and Applications (mqsilist)"
part: 'Part 5: ACE & MQ'
sectionNumber: 7
sectionTitle: 'Integration Nodes & Integration Servers'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "List all Integration Nodes, managed Integration Servers, deployed Applications, and live Message Flow statuses."
object: "Integration Node & Server"
action: "List & Inspect"
commandName: "mqsilist"
synonyms:
  - "mqsilist"
  - "list integration nodes"
  - "list deployed flows"
  - "bip1284i bip1325i"
---
# List and Inspect Integration Nodes, Servers, and Applications (mqsilist)

**`mqsilist`** is your status camera for ACE — run it with no flags for nodes, add a node name for servers, or drill all the way down to running flows.

![Integration Explorer panel matching the node, server, and deployed resource tree shown by mqsilist](/images/ace/integration-explorer-nodes.png)

---

## Syntax Levels (Zoom In Deeper)

| Command | What It Shows |
| :--- | :--- |
| `mqsilist` | Every Integration Node on this PC + linked Queue Manager + status |
| `mqsilist <IntegrationNodeName>` | All Integration Servers (`<IntegrationServerName>`) running inside node `<IntegrationNodeName>` |
| `mqsilist <IntegrationNodeName> -e <IntegrationServerName>` | All Applications, Libraries, and Policies deployed on server `<IntegrationServerName>` |
| `mqsilist <IntegrationNodeName> -e <IntegrationServerName> -k <ApplicationName> -d 2` | Deep view (`-d 2`) of every flow, status, and endpoints inside `<ApplicationName>` |

---

## Fast Example

```bash
mqsilist <IntegrationNodeName> -e <IntegrationServerName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
BIP1275I: Application '<ApplicationName>' on integration server '<IntegrationServerName>' is running.
BIP1284I: Integration server '<IntegrationServerName>' on integration node '<IntegrationNodeName>' is running.
BIP8071I: Successful command completion.
```

</details>

---

> [!TIP]
> Running an **Independent Integration Server**? Point `mqsilist` directly at its HTTP admin port: `mqsilist -i localhost -p 7600 -d 2`!

---

**Next:** [Inspect and Modify Runtime Properties (mqsireportproperties, mqsichangeproperties) →](#topic-180)

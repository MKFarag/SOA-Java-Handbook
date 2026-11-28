---
id: topic-184
slug: mqsistart-and-stop-server-command
topicNumber: 183
title: "Start and Stop a Managed Integration Server (mqsistart -e, mqsistop -e)"
part: 'Part 5: ACE & MQ'
sectionNumber: 7
sectionTitle: 'Integration Nodes & Integration Servers'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Start or stop one specific Integration Server without restarting the entire Integration Node."
object: "Managed Integration Server"
action: "Start & Stop"
commandName: "mqsistart -e & mqsistop -e"
synonyms:
  - "start integration server"
  - "stop integration server"
  - "mqsistart -e"
  - "mqsistop -e"
---

# Start and Stop a Managed Integration Server (mqsistart -e, mqsistop -e)

You don't have to reboot the entire Integration Node just to restart one server — pass **`-e <ServerName>`** to `mqsistop` and `mqsistart`.

---

## Syntax & Example

```bash
# Stop ONLY server <IntegrationServerName> inside node <IntegrationNodeName> (other servers keep running!)
mqsistop <IntegrationNodeName> -e <IntegrationServerName>

# Start ONLY server <IntegrationServerName> back up
mqsistart <IntegrationNodeName> -e <IntegrationServerName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
BIP1285I: Integration server '<IntegrationServerName>' on integration node '<IntegrationNodeName>' has been stopped.
BIP1284I: Integration server '<IntegrationServerName>' on integration node '<IntegrationNodeName>' is running.
BIP8071I: Successful command completion.
```

</details>

---

> [!TIP]
> Verify right away with `mqsilist <IntegrationNodeName>` — if a server fails to come back up, check Windows Event Viewer / syslog or `netstat`/`ss` for port conflicts (`HTTPConnector` port already bound).

---

**Next:** [Delete a Managed Integration Server (mqsideleteexecutiongroup) →](#topic-185)

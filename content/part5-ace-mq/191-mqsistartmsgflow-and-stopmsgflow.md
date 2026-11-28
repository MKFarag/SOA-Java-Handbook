---
id: topic-191
slug: mqsistartmsgflow-and-stopmsgflow
topicNumber: 168
title: "Control Message Flows and Reload Servers (mqsistartmsgflow, mqsistopmsgflow, mqsireload)"
part: 'Part 5: ACE & MQ'
sectionNumber: 8
sectionTitle: 'BAR Packaging, Deployment & Runtime Control'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Start and stop individual Message Flows or Applications with mqsistartmsgflow/mqsistopmsgflow and reload servers or credentials with mqsireload."
object: "Flow & Server Control"
action: "Start, Stop & Reload"
commandName: "mqsistartmsgflow, mqsistopmsgflow & mqsireload"
synonyms:
  - "mqsistartmsgflow"
  - "mqsistopmsgflow"
  - "stop application ace"
  - "pause message flow"
  - "mqsireload"
  - "mqsisetdbparms"
  - "reload execution group"
---
# Control Message Flows and Reload Servers (mqsistartmsgflow, mqsistopmsgflow, mqsireload)
Use **`mqsistopmsgflow`** and **`mqsistartmsgflow`** to pause or resume individual flows/applications without restarting the server, and **`mqsireload`** to bounce managed servers after credential or policy changes.

---

## 1. Start and Stop Flows or Applications (`mqsistartmsgflow`, `mqsistopmsgflow`)

```bash
# Stop ONE specific message flow inside <ApplicationName>
mqsistopmsgflow <IntegrationNodeName> -e <IntegrationServerName> -k <ApplicationName> -m <MessageFlowName>

# Stop the ENTIRE Application <ApplicationName>
mqsistopmsgflow <IntegrationNodeName> -e <IntegrationServerName> -k <ApplicationName>

# Start the flow back up
mqsistartmsgflow <IntegrationNodeName> -e <IntegrationServerName> -k <ApplicationName> -m <MessageFlowName>

# Same action on an Independent Integration Server (REST admin port 7600)
mqsistopmsgflow -i localhost -p 7600 -k <ApplicationName> -m <MessageFlowName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
BIP1276I: Message flow '<MessageFlowName>' on integration server '<IntegrationServerName>' has been stopped.
BIP8071I: Successful command completion.
```

</details>

> [!TIP]
> Stopping `<ApplicationName>` pauses its input triggers (`MQInput` stops reading `<InputQueueName>`; `HTTPInput` returns `503`), allowing MQ messages to queue safely until `mqsistartmsgflow` resumes processing.

---

## 2. Reload Managed Servers and Credentials (`mqsireload`)

After updating database or MQ credentials via `mqsisetdbparms` or changing security profiles, reload the server so it picks up the new values:

```bash
# 1. Update ODBC credentials on node <IntegrationNodeName>
mqsisetdbparms <IntegrationNodeName> -n odbc::<DSN_Name> -u <UserName> -p <Password>

# 2. Reload server <IntegrationServerName> (or omit -e to reload ALL managed servers)
mqsireload <IntegrationNodeName> -e <IntegrationServerName>
```

> [!NOTE]
> `mqsireload` stops and starts the Integration Server process atomically (add `-i` for immediate reload if a flow is stuck). For full SQL Server credential & `mqsicvp` setup, see [Configure Database Credentials, Verify with mqsicvp, and Query SQL Server →](#topic-218).

---

**Next:** [ACE CLI Commands Quick Reference →](#topic-196)

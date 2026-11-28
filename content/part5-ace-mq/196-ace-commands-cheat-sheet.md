---
id: topic-196
slug: ace-commands-cheat-sheet
topicNumber: 192
title: "ACE CLI Commands Quick Reference"
part: 'Part 5: ACE & MQ'
sectionNumber: 8
sectionTitle: 'BAR Packaging, Deployment & Runtime Control'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "One-page copy-paste reference for every daily ACE CLI command covering Nodes, Servers, BARs, Flows, and Trace."
object: "ACE CLI"
action: "Command Lookup"
commandName: "ACE CLI Reference"
synonyms:
  - "ace commands cheat sheet"
  - "mqsi commands list"
  - "ibmint commands"
---

# ACE CLI Commands Quick Reference

All essential ACE 12 commands on one page — replace `<IntegrationNodeName>` with your Node name, `<IntegrationServerName>` with your Server name, or swap `<IntegrationNodeName> -e <IntegrationServerName>` for `-i localhost -p 7600` on an Independent Server.

---

## Daily Commands Table

| Task | Command |
| :--- | :--- |
| **Load CLI environment (Linux)** | `. /opt/ibm/ace-12/server/bin/mqsiprofile` |
| **List all Nodes** | `mqsilist` |
| **List Servers & Apps on Node** | `mqsilist <IntegrationNodeName> -e <IntegrationServerName>` |
| **Create Node + link MQ** | `mqsicreatebroker <IntegrationNodeName> -q <QueueManagerName>` |
| **Start / Stop Node** | `mqsistart <IntegrationNodeName>` / `mqsistop <IntegrationNodeName>` |
| **Create / Start / Stop Server** | `mqsicreateexecutiongroup <IntegrationNodeName> -e <IntegrationServerName>` / `mqsistart <IntegrationNodeName> -e <IntegrationServerName>` |
| **Create Independent Server** | `mqsicreateworkdir <WorkDirPath>` |
| **Run Independent Server** | `IntegrationServer --name <IntegrationServerName> --work-dir <WorkDirPath>` |
| **Package BAR from source** | `ibmint package --input-path <WorkspacePath> --output-bar-file <BarFileName>.bar --project <ApplicationName>` |
| **Inspect BAR contents** | `mqsireadbar -b <BarFileName>.bar -r` |
| **Deploy BAR to Server** | `mqsideploy <IntegrationNodeName> -e <IntegrationServerName> -a <BarFileName>.bar` |
| **Stop / Start 1 Flow** | `mqsistopmsgflow <IntegrationNodeName> -e <IntegrationServerName> -k <ApplicationName> -m <MessageFlowName>` / `mqsistartmsgflow ...` |
| **Set DB / MQ credentials** | `mqsisetdbparms <IntegrationNodeName> -n odbc::<DSN_Name> -u <UserName> -p <Password>` |
| **Turn User Trace ON / OFF** | `mqsichangetrace <IntegrationNodeName> -u -e <IntegrationServerName> -l debug -r` / `-l none` |
| **Read & Format Trace** | `mqsireadlog <IntegrationNodeName> -u -e <IntegrationServerName> -o <TraceXmlFile> && mqsiformatlog -i <TraceXmlFile> -o <TraceTxtFile>` |

---

**Next Section — IBM MQ Queue Managers & Queues:** [IBM MQ Core Object Types (Queue Manager, Queue, Listener, Channel) →](#topic-198)

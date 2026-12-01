---
id: topic-268
slug: monitoring-events-activity-logs-stats
topicNumber: 268
title: "Production Monitoring Events, Activity Logs & Flow Statistics"
part: 'Part 5: ACE & MQ'
sectionNumber: 12
sectionTitle: 'Monitoring, Tracing & Troubleshooting'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Audit production flows safely without turning on heavy User Trace using Business Monitoring Events, Activity Logs, and Accounting & Flow Statistics (mqsichangeflowstats)."
object: "Monitoring, Activity Logs & Stats"
action: "Observe Flows in Production"
commandName: "mqsichangeflowstats, Monitoring Events & Activity Logs"
synonyms:
  - "activity log ace"
  - "monitoring events ace"
  - "monitoring profile policy"
  - "flow statistics ace"
  - "mqsichangeflowstats"
  - "accounting and statistics"
  - "production observability ace"
---
# Production Monitoring Events, Activity Logs & Flow Statistics

Never leave **User Trace** or **Service Trace** turned ON in production — heavy trace slows flows dramatically and fills disks quickly. Instead, ACE provides three **low-overhead production observability tools**:

---

## 1. Quick Comparison: Which Tool Do You Need?

| Tool | Overhead | Audience & Purpose |
| :--- | :--- | :--- |
| **Activity Logs** | Very Low | **Human-readable timeline** of real operations (`MQPUT`, `HTTP POST`, `ODBC SELECT`, `File read`) for ops teams |
| **Flow Accounting & Statistics** | Very Low | **CPU time, elapsed latency, min/max/avg duration per node & thread usage** — find bottlenecks |
| **Business Monitoring Events** | Low | **Structured XML/JSON audit events** published to MQ/MQTT when transactions start, fail, or hit key nodes |
| **User / Service Trace** | High *(Dev/Debug only)* | Step-by-step ESQL line tracing during incident reproduction (turn OFF immediately after capture) |

---

## 2. Enable Activity Logs in `server.conf.yaml`

Activity Logs record plain-English runtime actions (including queue names, HTTP URLs, SQL statements, and errors) into rolling log files without editing your flows:

```yaml
ActivityLog:
  defaultActivityLog:
    enabled: true
    fileName: '/var/ace/logs/activity/ace-activity.log'
    numberOfLogs: 5
    maxAgeMins: 0
    fileSizeMb: 25
    formatEntries: true
```

<details data-type="output">
<summary>Sample Activity Log Entries</summary>

```text
2026-11-28 10:15:02.114 | OrderFlow | HTTPInput: Received POST request on /orders/v1/create
2026-11-28 10:15:02.129 | OrderFlow | EnrichOrder: Executed ODBC statement on DSN 'SalesDB'
2026-11-28 10:15:02.142 | OrderFlow | MQOutput: Put message to queue 'ORDERS.OUT' on QMgr 'QM1'
```

</details>

---

## 3. Enable Flow Statistics (`mqsichangeflowstats` or Web UI)

Measure **which exact node or ESQL module is slow**, check thread starvation, and stream JSON metrics to the ACE Web UI or Grafana/Influx/MQTT:

```bash
# Enable snapshot statistics (every 20s) for all flows in Server1 (JSON output for Web UI)
mqsichangeflowstats MyNode -e Server1 -s -j -c active -o json -n advanced

# View statistics immediately in ACE Web UI (http://localhost:4414 or :7600 -> Statistics tab)
# Or configure permanently in server.conf.yaml:
```

```yaml
Statistics:
  Snapshot:
    publicationOn: 'active'
    nodeDataLevel: 'advanced'
    threadDataLevel: 'basic'
    outputFormat: 'json'
```

---

## 4. Non-Invasive Business Monitoring Events

Attach **Monitoring Events** to any node's `In`, `Out`, `Failure`, or `Catch` terminal (either in the Toolkit node **Monitoring** tab or dynamically via a **Monitoring Profile Policy** `.monprofile.xml`) to emit transaction-level events (`transaction.Start`, `transaction.End`, `transaction.Rollback`) with correlated payloads and selected fields (`$Root/JSON/Data/orderId`).

- **Enable Monitoring on a Server:**
  ```bash
  mqsichangeflowmonitoring MyNode -e Server1 -j -c active
  ```
- **Emit Target:** Events publish asynchronously to IBM MQ (`SYSTEM.BROKER.MONITORING.*` or custom pub/sub topic) or MQTT so SIEM / Splunk / Elastic dashboards track business transactions in real time without changing flow code!

---

**See also:** [ACE Web UI & REST Admin](#topic-195) · [User & Service Trace Troubleshooting](#topic-193) · [BIP Error Codes Reference](#topic-219)

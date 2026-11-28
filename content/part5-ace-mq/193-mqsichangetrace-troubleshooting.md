---
id: topic-193
slug: mqsichangetrace-troubleshooting
topicNumber: 184
title: "Capture, Extract, and Format ACE Trace Logs (mqsichangetrace, mqsireadlog, mqsiformatlog)"
part: 'Part 5: ACE & MQ'
sectionNumber: 12
sectionTitle: 'Monitoring, Tracing & Troubleshooting'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 3 min read
shortDescription: "Enable and disable User or Service Trace with mqsichangetrace, export logs with mqsireadlog, and format readable traces with mqsiformatlog."
object: "Diagnostic Trace Logs"
action: "Capture, Extract & Format"
commandName: "mqsichangetrace, mqsireadlog & mqsiformatlog"
synonyms:
  - "mqsichangetrace"
  - "user trace vs service trace"
  - "debug trace ace"
  - "turn off trace ace"
  - "mqsireadlog"
  - "mqsiformatlog"
  - "format trace xml ace"
  - "read user trace ace"
---
# Capture, Extract, and Format ACE Trace Logs (mqsichangetrace, mqsireadlog, mqsiformatlog)
When Flow Exerciser is unavailable (such as headless UAT or test servers), capture step-by-step execution trace with **`mqsichangetrace`**, export the binary/XML buffer with **`mqsireadlog`**, and format it into readable text with **`mqsiformatlog`**.

---

## User Trace vs. Service Trace

| Trace Type | Flag | What It Records | When to Use |
| :--- | :--- | :--- | :--- |
| **User Trace** | `-u` | Every node entry/exit, ESQL statement, route match, and error | **95% of flow & ESQL debugging** |
| **Service Trace** | `-t` | Deep internal C++ / IBM Support engine diagnostics | Requested by IBM Support (very large, high overhead) |

---

## Complete Capture -> Extract -> Format Workflow

```bash
# 1. Enable User Trace (debug level, 20MB buffer, reset previous buffer)
mqsichangetrace <IntegrationNodeName> -u -e <IntegrationServerName> -l debug -c 20480 -r

# 2. >>> Send 1 test message to reproduce the issue <<<

# 3. Disable User Trace immediately!
mqsichangetrace <IntegrationNodeName> -u -e <IntegrationServerName> -l none

# 4. Export internal trace buffer to XML
mqsireadlog <IntegrationNodeName> -u -e <IntegrationServerName> -o <TraceXmlPath>

# 5. Format raw XML into readable plain text
mqsiformatlog -i <TraceXmlPath> -o <TraceTxtPath>
```

<details data-type="output">
<summary>Sample Lines Inside &lt;TraceTxtPath&gt;</summary>

```text
BIP8071I: Successful command completion.

2026-11-25 10:15:02.410  BIP2537I: Node '<MessageFlowName>.Compute': Executing statement ''SET OutputRoot.JSON.Data.status = 'OK';''
2026-11-25 10:15:02.415  BIP2602I: Sending message from '<MessageFlowName>.MQOutput' to queue '<OutputQueueName>'.
```

</details>

> [!WARNING]
> **Never forget step 3 (`-l none`)!** Leaving `-l debug` running in production cuts throughput by 50–80% and rapidly rotates buffers. On an Independent Integration Server, pass `-w <WorkDirPath>` instead of `<IntegrationNodeName> -e <IntegrationServerName>`.

> [!TIP]
> Search the formatted `<TraceTxtPath>` for **`BIP`** or **`Exception`** from bottom to top — the failing ESQL line or parser error appears right above the stack unwind.

---

**Next:** [ACE BIP Info and Error Codes Reference (mqsiexplain) →](#topic-219)

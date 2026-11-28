---
id: topic-199
slug: crtmqm-create-queue-manager
topicNumber: 170
title: "Queue Manager Lifecycle and Status (crtmqm, strmqm, endmqm, dltmqm, dspmq, dspmqver)"
part: 'Part 5: ACE & MQ'
sectionNumber: 9
sectionTitle: 'IBM MQ Queue Managers & Queues'
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Create, start, stop, delete, and check status/version of IBM MQ Queue Managers using crtmqm, strmqm, endmqm, dltmqm, dspmq, and dspmqver."
object: "Queue Manager"
action: "Create, Control & Inspect"
commandName: "crtmqm, strmqm, endmqm, dltmqm, dspmq & dspmqver"
synonyms:
  - "crtmqm"
  - "create queue manager mq"
  - "crtmqm -q"
  - "circular vs linear logging mq"
  - "strmqm"
  - "endmqm"
  - "dltmqm"
  - "stop queue manager immediate"
  - "dspmq"
  - "dspmqver"
  - "check queue manager status"
  - "mq version command"
---
# Queue Manager Lifecycle and Status (crtmqm, strmqm, endmqm, dltmqm, dspmq, dspmqver)
Manage the complete OS-level lifecycle and status checks of an IBM MQ Queue Manager from CMD or Bash (outside `runmqsc`).

---

## 1. Create a Queue Manager (`crtmqm`)

```bash
# Create Queue Manager <QueueManagerName> and set as default (-q)
crtmqm -q <QueueManagerName>
```

<details data-type="output">
<summary>Expected Create Output</summary>

```text
IBM MQ queue manager created.
Directory 'C:\ProgramData\IBM\MQ\qmgrs\<QueueManagerName>' created.
The queue manager is associated with installation 'Installation1'.
Creating or replacing default objects for queue manager '<QueueManagerName>'.
Default objects statistics : 84 created. 0 replaced. 0 failed.
Completing setup.
Setup completed.
```

</details>

| Flag | Meaning | Best For |
| :--- | :--- | :--- |
| **`-q`** | Marks as default QMGR (`strmqm`, `runmqsc` work without typing the name) | Single-QMGR dev machines |
| **`-lc`** | Circular logging *(default)* — reuses log files to cap disk usage | Local dev & standard messaging |
| **`-ll`** | Linear logging — keeps archival logs for point-in-time recovery | High-compliance production |

---

## 2. Start, Stop, and Delete (`strmqm`, `endmqm`, `dltmqm`)

`crtmqm` leaves the Queue Manager stopped until you run `strmqm`:

```bash
# Start Queue Manager
strmqm <QueueManagerName>

# Controlled stop (waits for active apps to disconnect)
endmqm <QueueManagerName>

# Wait for completion (-w) and force immediate stop (-i) if apps stay connected
endmqm -w -i <QueueManagerName>

# Permanently delete a STOPPED Queue Manager and all its queues/messages
dltmqm <QueueManagerName>
```

> [!WARNING]
> `endmqm` without `-i` can wait for minutes while ACE holds open queue handles. Always run **`mqsistop <IntegrationNodeName>` first**, then **`endmqm -w <QueueManagerName>`** (or `endmqm -i` in dev).

---

## 3. Check Queue Managers & MQ Version (`dspmq`, `dspmqver`)

```bash
dspmq      # List every Queue Manager and its live status
dspmqver   # Print installed IBM MQ version and OS platform
```

<details data-type="output">
<summary>Expected Status & Version Output</summary>

```text
QMNAME(<QueueManagerName>)                                             STATUS(Running)
QMNAME(<QueueManagerName2>)                                            STATUS(Ended normally)

Name:        IBM MQ
Version:     9.4.0.0
Level:       p940-L240606
Platform:    IBM MQ for Windows (x64 platform)
```

</details>

| Status | Meaning | Action |
| :--- | :--- | :--- |
| **`Running`** | Healthy and accepting connections | Proceed normally |
| **`Ended normally`** / **`Ended immediately`** | Stopped | Run `strmqm <QueueManagerName>` |
| **`Ending immediately`** / **`Quiescing`** | Shutting down | Wait briefly and re-run `dspmq` |

---

**Next:** [Local Queue Management (DEFINE, DISPLAY, ALTER, CLEAR, DELETE QLOCAL) →](#topic-202)

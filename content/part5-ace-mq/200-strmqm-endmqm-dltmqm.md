---
id: topic-200
slug: strmqm-endmqm-dltmqm
topicNumber: 196
title: "Start, Stop, and Delete Queue Managers (strmqm, endmqm, dltmqm)"
part: 'Part 5: ACE & MQ'
sectionNumber: 9
sectionTitle: 'IBM MQ Queue Managers & Queues'
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Start a Queue Manager with strmqm, shut it down cleanly or immediately with endmqm, and remove old QMGRs with dltmqm."
object: "Queue Manager"
action: "Start, Stop & Delete"
commandName: "strmqm, endmqm & dltmqm"
synonyms:
  - "strmqm"
  - "endmqm"
  - "dltmqm"
  - "stop queue manager immediate"
---

# Start, Stop, and Delete Queue Managers (strmqm, endmqm, dltmqm)

Manage the full lifecycle of an IBM MQ Queue Manager from your OS shell (`CMD` or `Bash`, not inside `runmqsc`).

---

## Start, Stop & Delete Commands

```bash
# 1. Start Queue Manager <QueueManagerName>
strmqm <QueueManagerName>

# 2. Controlled stop (waits for active apps to disconnect)
endmqm <QueueManagerName>

# 3. Wait until stop completes (-w) OR immediate stop (-i) if an app stays connected
endmqm -w -i <QueueManagerName>

# 4. Permanently delete a STOPPED Queue Manager (and all its queues/messages!)
dltmqm <QueueManagerName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
IBM MQ queue manager '<QueueManagerName>' starting.
IBM MQ queue manager '<QueueManagerName>' started using V9.4.0.0.
```

</details>

---

> [!WARNING]
> Running `endmqm <QueueManagerName>` without `-i` can hang for minutes if **ACE** still holds an open connection! Always run **`mqsistop <Node>` first**, then **`endmqm -w <QueueManagerName>`** (or `endmqm -i <QueueManagerName>` in dev).

---

**Next:** [Check Queue Manager Status and MQ Version (dspmq, dspmqver) →](#topic-201)

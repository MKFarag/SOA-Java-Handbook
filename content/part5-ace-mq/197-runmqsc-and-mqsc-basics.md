---
id: topic-197
slug: runmqsc-and-mqsc-basics
topicNumber: 170
title: "IBM MQ Core Objects and the runmqsc Admin Shell"
part: 'Part 5: ACE & MQ'
sectionNumber: 9
sectionTitle: 'IBM MQ Queue Managers & Queues'
sectionDescription: "Core MQ objects, runmqsc admin shell, Queue Manager lifecycle, local queue management, queue status monitoring, and safety queues."
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Understand the 4 core IBM MQ objects (QMGR, Queue, Listener, Channel) and execute interactive or piped MQSC commands with runmqsc."
object: "MQSC Admin Shell"
action: "Understand & Run MQSC"
commandName: "runmqsc & MQ Objects"
synonyms:
  - "mq object types"
  - "queue manager vs queue vs channel"
  - "mq listener port 1414"
  - "svrconn channel"
  - "runmqsc"
  - "mqsc shell"
  - "pipe runmqsc command"
  - "exit runmqsc end"
---
# IBM MQ Core Objects and the runmqsc Admin Shell
Every IBM MQ setup consists of four core objects administered through OS shell commands (`crtmqm`, `strmqm`, `dspmq`) and MQSC commands inside **`runmqsc`** (`DEFINE QLOCAL`, `DISPLAY QSTATUS`).

---

## 1. Core IBM MQ Object Types

| Object | Role | Example | When Needed? |
| :--- | :--- | :--- | :--- |
| **Queue Manager (`QMGR`)** | MQ server container hosting queues and logs | `<QueueManagerName>` | Always |
| **Queue (`QLOCAL`)** | Durable mailbox storing messages | `<InputQueueName>`, `<OutputQueueName>` | Always |
| **Listener (`LISTENER`)** | TCP/IP listening port | `<ListenerName>` on port `1414` | Remote `CLIENT` connections & MQ Explorer |
| **Channel (`SVRCONN`)** | Network doorway for remote clients | `<ChannelName>` | Remote `CLIENT` connections & MQ Explorer |

> [!NOTE]
> When ACE and MQ run on the same PC in [Local Bindings mode](#topic-168), only a **Queue Manager** and **Local Queues** are required.

---

## 2. Run Interactive or Scripted MQSC (`runmqsc`)

### Mode 1: Interactive Shell
```bash
runmqsc <QueueManagerName>
```

Inside `runmqsc`, enter MQSC statements and type **`END`** to exit:

```text
DEFINE QLOCAL('<InputQueueName>') REPLACE
DISPLAY QLOCAL('<InputQueueName>')
END
```

<details data-type="output">
<summary>Expected Output</summary>

```text
5724-H72 (C) Copyright IBM Corp. 1994, 2024.
Starting MQSC for queue manager <QueueManagerName>.

     1 : DEFINE QLOCAL('<InputQueueName>') REPLACE
AMQ8006I: IBM MQ queue created.
     2 : END
One MQSC command read.
No commands have a syntax error.
```

</details>

### Mode 2: Scripted Pipe One-Liner
```bash
echo DISPLAY QLOCAL(*) | runmqsc <QueueManagerName>
```

> [!TIP]
> **MQSC auto-uppercases unquoted names!** Always wrap queue, channel, and listener names in **single quotes (`'<InputQueueName>'`)** to preserve lowercase or dot characters.

---

**Next:** [Queue Manager Lifecycle and Status (crtmqm, strmqm, endmqm, dltmqm, dspmq, dspmqver) →](#topic-199)

---
id: topic-202
slug: define-qlocal-create-queue
topicNumber: 171
title: "Local Queue Management (DEFINE, DISPLAY, ALTER, CLEAR, DELETE QLOCAL)"
part: 'Part 5: ACE & MQ'
sectionNumber: 9
sectionTitle: 'IBM MQ Queue Managers & Queues'
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Create, inspect, modify, empty, and delete IBM MQ local queues using DEFINE QLOCAL, DISPLAY QLOCAL, ALTER QLOCAL, CLEAR QLOCAL, and DELETE QLOCAL."
object: "Local Queue"
action: "Create, Inspect, Modify & Delete"
commandName: "DEFINE, DISPLAY, ALTER, CLEAR & DELETE QLOCAL"
synonyms:
  - "define qlocal"
  - "create local queue mq"
  - "mq explorer create queue"
  - "defpsist bothresh"
  - "display qlocal"
  - "alter qlocal"
  - "curdepth maxdepth"
  - "put disabled get enabled mq"
  - "clear qlocal"
  - "delete qlocal"
  - "queue in use amq8148"
  - "purge mq queue"
---
# Local Queue Management (DEFINE, DISPLAY, ALTER, CLEAR, DELETE QLOCAL)
Every queue referenced by an ACE `MQInput` or `MQOutput` node must exist on the target Queue Manager. Manage local queues via **MQ Explorer** or inside **`runmqsc <QueueManagerName>`**.

![IBM MQ Explorer wizard creating a New Local Queue](/images/ace/mq-explorer-create-local-queue.png)

---

## 1. Create Local Queues (`DEFINE QLOCAL`)

```text
DEFINE QLOCAL('<InputQueueName>')  DESCR('Orders inbound queue')  DEFPSIST(YES) MAXDEPTH(50000) REPLACE
DEFINE QLOCAL('<OutputQueueName>') DESCR('Orders outbound queue') DEFPSIST(YES) MAXDEPTH(50000) REPLACE
```

| Attribute | Recommended Setting | Purpose |
| :--- | :--- | :--- |
| **`DEFPSIST(YES)`** | Persistent by default | Messages survive QMGR restarts when producers use default persistence |
| **`MAXDEPTH(50000)`** | Max queued messages (default `5000`) | Prevents `MQRC 2053` queue-full errors under burst load |
| **`REPLACE`** | Updates attributes if queue already exists | Makes scripts idempotent |

> [!TIP]
> Queue names are **case-sensitive** in IBM MQ (`'<InputQueueName>'` vs `'in.q'`). Use consistent naming across MQ and ACE.

---

## 2. Inspect and Modify Queues (`DISPLAY QLOCAL`, `ALTER QLOCAL`)

```text
* List non-system user queues with current depth and max depth
DISPLAY QLOCAL(*) WHERE(NAME NS 'SYSTEM.') CURDEPTH MAXDEPTH

* Show all attributes for one queue
DISPLAY QLOCAL('<InputQueueName>') ALL

* Raise MAXDEPTH without losing queued messages
ALTER QLOCAL('<InputQueueName>') MAXDEPTH(100000)

* Block new PUTs during maintenance while ACE finishes draining (GET remains enabled)
ALTER QLOCAL('<InputQueueName>') PUT(DISABLED)
```

<details data-type="output">
<summary>Expected Output</summary>

```text
AMQ8006I: IBM MQ queue created.
AMQ8409I: Display Queue details.
   QUEUE(<InputQueueName>)                             TYPE(QLOCAL)
   CURDEPTH(3)                             MAXDEPTH(50000)
```

</details>

> [!TIP]
> Re-enable producers after maintenance with `ALTER QLOCAL('<InputQueueName>') PUT(ENABLED)`.

---

## 3. Clear and Delete Queues (`CLEAR QLOCAL`, `DELETE QLOCAL`)

```text
* Empty all messages inside <InputQueueName> (queue definition remains)
CLEAR QLOCAL('<InputQueueName>')

* Permanently remove queue <QueueName> (must be empty first)
DELETE QLOCAL('<QueueName>')

* Force delete queue EVEN with messages inside (use carefully!)
DELETE QLOCAL('<QueueName>') PURGE
```

<details data-type="output">
<summary>Expected Clear Output</summary>

```text
AMQ8022I: IBM MQ queue cleared.
```

</details>

> [!WARNING]
> Seeing **`AMQ8148S: IBM MQ object in use`** on `CLEAR QLOCAL`? An active consumer (such as your ACE `MQInput` flow, `IPPROCS > 0`) holds the queue open. Stop the flow (`mqsistopmsgflow`) or drain messages with `amqsget` first.

---

**Next:** [Monitor Queue Depth and Active Handles (DISPLAY QSTATUS) →](#topic-205)

---
id: topic-204
slug: clear-and-delete-qlocal
topicNumber: 200
title: "Clear and Delete Local Queues (CLEAR QLOCAL, DELETE QLOCAL)"
part: 'Part 5: ACE & MQ'
sectionNumber: 9
sectionTitle: 'IBM MQ Queue Managers & Queues'
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Empty stuck test messages from a queue with CLEAR QLOCAL, or permanently remove an obsolete queue with DELETE QLOCAL."
object: "Local Queue"
action: "Clear & Delete"
commandName: "CLEAR QLOCAL & DELETE QLOCAL"
synonyms:
  - "clear qlocal"
  - "delete qlocal"
  - "queue in use amq8148"
  - "purge mq queue"
---

# Clear and Delete Local Queues (CLEAR QLOCAL, DELETE QLOCAL)

Need to wipe 500 bad test messages out of `<InputQueueName>` during dev? Use **`CLEAR QLOCAL`** inside `runmqsc`. Want to remove the queue definition altogether? Use **`DELETE QLOCAL`**.

---

## Commands (Inside `runmqsc <QueueManagerName>`)

```text
* Empty all messages inside <InputQueueName> (queue definition stays!)
CLEAR QLOCAL('<InputQueueName>')

* Permanently remove queue <QueueName> (must be empty first!)
DELETE QLOCAL('<QueueName>')

* Delete queue EVEN if messages still sit inside (USE CAREFULLY!)
DELETE QLOCAL('<QueueName>') PURGE
```

<details data-type="output">
<summary>Expected Output</summary>

```text
AMQ8022I: IBM MQ queue cleared.
```

</details>

---

> [!WARNING]
> Getting **`AMQ8148S: IBM MQ object in use`** when running `CLEAR QLOCAL('<InputQueueName>')`? That means an active app (usually your **ACE `MQInput` flow!**) has the queue open for reading (`IPPROCS > 0`). Stop the flow first (`mqsistopmsgflow ...`) or read messages cleanly with `amqsget`, then clear!

---

**Next:** [Monitor Queue Depth and Active Handles (DISPLAY QSTATUS) →](#topic-205)

---
id: topic-210
slug: amqsput-send-test-message
topicNumber: 176
title: "Test, Consume, and Browse MQ Queues from CLI (amqsput, amqsget, amqsbcg)"
part: 'Part 5: ACE & MQ'
sectionNumber: 10
sectionTitle: 'IBM MQ Networking, Security & Message Testing'
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Send test messages with amqsput, consume messages with amqsget, and browse payloads and MQMD headers non-destructively with amqsbcg."
object: "MQ Sample Tools"
action: "Put, Get & Browse Messages"
commandName: "amqsput, amqsget & amqsbcg"
synonyms:
  - "amqsput"
  - "amqsputc client"
  - "put test message on queue cli"
  - "pipe echo amqsput"
  - "amqsget"
  - "amqsgetc"
  - "read message from queue cli"
  - "destructive get mq"
  - "amqsbcg"
  - "browse mq queue cli"
  - "inspect mqmd headers"
  - "peek mq message"
---
# Test, Consume, and Browse MQ Queues from CLI (amqsput, amqsget, amqsbcg)
IBM MQ ships three built-in CLI sample tools for testing queues directly from CMD or Bash: **`amqsput`** (send), **`amqsget`** (destructive read), and **`amqsbcg`** (non-destructive browse with `MQMD` headers).

![IBM MQ Explorer Queues view showing depth without draining messages](/images/ace/mq-explorer-queues-depth.png)

---

## 3 Sample Tools Compared

| Tool | Removes Message? | Shows `MQMD` Headers? | Remote Client Variant |
| :--- | :--- | :--- | :--- |
| **`amqsput`** | Adds new message | Uses defaults | `amqsputc` |
| **`amqsget`** | **Yes (Destructive)** | No (body only) | `amqsgetc` |
| **`amqsbcg`** | **No (Safe Browse)** | **Yes (Full hex + ASCII)** | `amqsbcgc` |

*(Use the `c` suffix — `amqsputc`, `amqsgetc`, `amqsbcgc` — when connecting to a remote Queue Manager via `MQSERVER`.)*

---

## 1. `amqsput`: Send a Test Message

```bash
# Interactive mode (paste payload, press Enter, then Enter on blank line to finish)
amqsput <InputQueueName> <QueueManagerName>

# One-line pipe mode
echo {"orderId": 102, "amount": 99} | amqsput <InputQueueName> <QueueManagerName>
```

<details data-type="output">
<summary>Interactive Session Output</summary>

```text
Sample AMQSPUT0 start
target queue is <InputQueueName>
{"orderId": 101, "amount": 250}

Sample AMQSPUT0 end
```

</details>

---

## 2. `amqsget`: Read & Empty a Queue (Destructive)

```bash
amqsget <OutputQueueName> <QueueManagerName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
Sample AMQSGET0 start
message <{"orderId":101,"status":"PROCESSED"}>
no more messages
Sample AMQSGET0 end
```

</details>

> [!WARNING]
> **`amqsget` permanently removes messages** from the queue and waits ~15 seconds after the last message before printing `no more messages`. Use `amqsbcg` when you only want to inspect messages.

---

## 3. `amqsbcg`: Peek Without Deleting (Payload + `MQMD`)

```bash
amqsbcg <OutputQueueName> <QueueManagerName>
```

<details data-type="output">
<summary>Expected Browse Output</summary>

```text
AMQSBCG0 - starts here
**********************
 MQGET of message number 1, CompCode:0 Reason:0
****Message descriptor****
  MsgId   : X'414D5120534342514D...'
  CorrelId: X'0000000000000000...'
  ReplyToQ: '                                                '
  Format  : 'MQSTR   '
****   Message      ****
 length - 32 bytes
00000000:  7B22 6F72 6465 7249 6422 3A31 3031 2C22 '{"orderId":101,"'
00000010:  7374 6174 7573 223A 2250 524F 4345 5353 'status":"PROCESS'
```

</details>

---

**Next:** [IBM MQ CLI Commands Quick Reference →](#topic-214)

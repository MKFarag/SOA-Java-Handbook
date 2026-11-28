---
id: topic-167
slug: what-is-ibm-mq-vs-ace
topicNumber: 132
title: "IBM MQ vs App Connect Enterprise (Roles & Responsibilities)"
part: 'Part 5: ACE & MQ'
sectionNumber: 1
sectionTitle: 'ACE & MQ Architecture & Environment'
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Understand the clear split between IBM MQ (reliable mailboxes & queues) and ACE (logic, mapping & routing)."
object: "IBM MQ vs ACE"
action: "Compare Roles"
commandName: "IBM MQ vs ACE"
synonyms:
  - "ibm mq vs ace"
  - "what is queue manager"
  - "mq explorer"
  - "difference between mq and ace"
---
# IBM MQ vs App Connect Enterprise (Roles & Responsibilities)

**IBM MQ** and **IBM App Connect Enterprise (ACE)** are two separate products designed to work together like a **post office** and a **processing office**.

![IBM MQ Explorer showing local queues `<InputQueueName>` and `<OutputQueueName>` inside `<QueueManagerName>` with current queue depth](/images/ace/mq-explorer-queues-depth.png)

---

## Role Comparison

| Product | Analogy | Actual Job | Never Does |
| :--- | :--- | :--- | :--- |
| **IBM MQ** | Secure Mailbox / Post Office | Stores messages safely on disk in queues; guarantees **"once-and-only-once"** delivery even if servers reboot | Does **not** transform JSON to XML or call REST APIs |
| **IBM ACE** | Sorting & Processing Worker | Reads messages from queues/HTTP/files, transforms schemas, queries DBs, routes, and delivers results | Does **not** act as a long-term durable message broker itself |

---

## Can You Run ACE Without IBM MQ?

**Yes!** If your ACE flows only handle `HTTPInput -> Mapping -> HTTPReply` or `FileInput -> FileOutput`, IBM MQ does not even need to be installed.

However, as soon as you use **`MQInput`**, **`MQOutput`**, **`MQGet`**, **`MQReply`**, or **Aggregation/Collector** nodes, ACE must connect to an **IBM MQ Queue Manager** (like `<QueueManagerName>`).

---

**Next:** [ACE & IBM MQ Terminology Glossary →](#topic-134)

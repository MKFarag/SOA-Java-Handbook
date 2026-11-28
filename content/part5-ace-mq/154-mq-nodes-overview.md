---
id: topic-154
slug: mq-nodes-overview
topicNumber: 162
title: "IBM MQ Nodes Comparison (MQInput, MQOutput, MQGet, MQReply)"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport & Integration Nodes (MQ, HTTP & File)'
sectionDescription: "IBM MQ nodes (MQInput, MQOutput, MQGet, MQReply), HTTP/REST nodes (HTTPInput, HTTPReply, HTTPRequest), and File nodes (FileInput, FileOutput, FileRead)."
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Tell the 4 core IBM MQ nodes apart at a glance: MQInput starts a flow, MQOutput sends, MQGet reads mid-flow, MQReply answers."
object: "IBM MQ Nodes"
action: "Compare MQ Nodes"
commandName: "MQInput, MQOutput, MQGet & MQReply"
synonyms:
  - "mqinput vs mqget"
  - "mqoutput vs mqreply"
  - "ace mq nodes difference"
  - "ibm mq palette"
---
# IBM MQ Nodes Comparison (MQInput, MQOutput, MQGet, MQReply)

ACE provides four core IBM MQ nodes, each designed for a specific position and messaging role in a flow:

![Diagram comparing MQInput (start), MQGet (middle), MQOutput (send to fixed queue), and MQReply (send to ReplyToQ)](/images/ace/diagram-mq-nodes.svg)

---

## Pick the Right MQ Node in 5 Seconds

| Node | Position in Flow | What Queue Does It Use? | Simple Mental Model |
| :--- | :--- | :--- | :--- |
| **`MQInput`** | **Start** (Trigger) | Fixed queue you configure | *"Wake up whenever a message arrives on `<InputQueueName>`"* |
| **`MQGet`** | **Middle** | Queue you configure (or CorrelId lookup) | *"Pause this flow right now, go fetch one message from `<LookupQueueName>`, and come back"* |
| **`MQOutput`** | **End / Anywhere** | Fixed queue (or `LocalEnvironment` override) | *"Put this message into `<OutputQueueName>`"* |
| **`MQReply`** | **End** | Automatically reads `MQMD.ReplyToQ` & `ReplyToQMgr` | *"Return an answer to whoever sent the request"* |

---

> [!TIP]
> If your flow is triggered by `HTTPInput` and needs to pull an item from MQ in the middle, **you cannot use `MQInput` in the middle** (it has no `In` terminal!) — always use **`MQGet`** instead.

---

**Next:** [MQInput Node: Start a Flow from a Queue →](#topic-155)

---
id: topic-154
slug: mq-nodes-overview
topicNumber: 155
title: "IBM MQ Nodes: MQInput, MQOutput, MQGet, and MQReply"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport & Integration Nodes (MQ, HTTP & File)'
sectionDescription: "IBM MQ nodes (MQInput, MQOutput, MQGet, MQReply), HTTP nodes (HTTPInput, HTTPReply, HTTPRequest), REST API Projects (OpenAPI/Swagger, RESTRequest), and File nodes."
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 5 min read
shortDescription: "Configure and compare all 4 IBM MQ nodes: MQInput (trigger), MQOutput (static/dynamic send), MQGet (mid-flow read), and MQReply (ReplyToQ)."
object: "IBM MQ Nodes"
action: "Read, Write, Fetch & Reply"
commandName: "MQInput, MQOutput, MQGet & MQReply"
synonyms:
  - "mqinput vs mqget"
  - "mqoutput vs mqreply"
  - "ace mq nodes difference"
  - "ibm mq palette"
  - "mqinput node ace"
  - "queue name property"
  - "transaction mode mqinput"
  - "start flow from queue"
  - "mqoutput node"
  - "destination mode destination list"
  - "localenvironment mq destinationdata"
  - "dynamic queue routing"
  - "mqget node ace"
  - "get by correlation id"
  - "no message terminal"
  - "mqreply node"
  - "replytoq"
  - "replytoqmgr"
  - "request reply pattern mq"
---
# IBM MQ Nodes: MQInput, MQOutput, MQGet, and MQReply
ACE provides four core IBM MQ nodes, each designed for a specific position and messaging role in a message flow:

![Diagram comparing MQInput (start), MQGet (middle), MQOutput (send to fixed queue), and MQReply (send to ReplyToQ)](/images/ace/diagram-mq-nodes.svg)

---

## Core IBM MQ Nodes at a Glance

| Node | Position in Flow | Target Queue Source | Messaging Role |
| :--- | :--- | :--- | :--- |
| **`MQInput`** | **Start** (Trigger) | Fixed queue property | Triggers a flow whenever a message lands on `<InputQueueName>` |
| **`MQOutput`** | **End / Anywhere** | Fixed queue or `LocalEnvironment` | Writes a message to `<OutputQueueName>` (can continue via `Out`) |
| **`MQGet`** | **Middle** | Queue property / `CorrelId` lookup | Reads a queued message on demand mid-flow (e.g., inside an HTTP flow) |
| **`MQReply`** | **End** | `MQMD.ReplyToQ` & `ReplyToQMgr` | Replies automatically to the queue specified in the incoming request header |

---

## 1. `MQInput`: Trigger a Flow from a Queue

![Flow Exerciser testing an MQ flow with MQInput and MQOutput connected](/images/ace/mq-flow-exerciser-test.png)

| Tab | Property | Recommended Setting | Purpose |
| :--- | :--- | :--- | :--- |
| **Basic** | **Queue name *** | `<InputQueueName>` | Must already exist in IBM MQ (`DEFINE QLOCAL`) |
| **MQ Connection** | **Connection / Policy** | Default *(Node QMGR)* or `MQEndpoint` policy | Selects the Queue Manager hosting `<InputQueueName>` |
| **Input Message Parsing** | **Message domain** | `JSON` / `XMLNSC` / `BLOB` | Parser for incoming message body |
| **Advanced** | **Transaction mode** | `Automatic` *(default)* | Rolls back message to input queue on unhandled errors |

> [!WARNING]
> `MQRC 2085 (MQRC_UNKNOWN_OBJECT_NAME)` means the queue name in **Basic -> Queue name** does not match any queue on that Queue Manager (queue names are case-sensitive — see [Troubleshoot IBM MQ Errors](#topic-173)).

---

## 2. `MQOutput`: Write to Static or Dynamic Queues

| Tab | Property | Setting | Effect |
| :--- | :--- | :--- | :--- |
| **Basic** | **Queue name** | `<OutputQueueName>` | Static target queue |
| **Basic** | **Queue manager name** | Empty *(local)* or remote QMGR | Target Queue Manager when not using a policy |
| **Request** | **Reply-to queue** | Optional | Stamps `MQMD.ReplyToQ` for request-reply flows |
| **Advanced** | **Destination mode** | `Queue Name` or `Destination List` | Use `Destination List` for dynamic ESQL queue routing |

For dynamic routing, set **Destination mode = `Destination List`** and configure a preceding `Compute` node (**Compute mode = `LocalEnvironment And Message`**):

```esql
SET OutputLocalEnvironment.Destination.MQ.DestinationData[1].queueName = '<TargetQueueName>';
```

> [!TIP]
> `MQOutput` does not have to end a flow — wire `MQOutput.Out` to an audit or reply node whenever further steps are needed.

---

## 3. `MQGet`: Read a Queue Mid-Flow

Because `MQInput` has no `In` terminal, use **`MQGet`** whenever an already-running flow (such as `HTTPInput`) needs to fetch a message from MQ mid-flight.

| Terminal | Fires When... | Recommended Wiring |
| :--- | :--- | :--- |
| **Out** | Matching message found and read | Continue with retrieved payload |
| **No Message** | Queue empty or wait timed out | Handle cleanly (e.g., HTTP 202) instead of failing |
| **Warning** | Message truncated (buffer too small) | Increase buffer or inspect warning |
| **Failure** | Queue missing or MQ connection down | Error handler |

- **Match replies safely:** Enable **Properties -> Request -> Get by correlation ID** so ACE pulls only the message matching your `MQMD.MsgId` / `CorrelId`.
- **Keep timeouts bounded:** Set a short **Wait interval (ms)** (e.g., `5000`) inside synchronous HTTP flows so callers do not time out.

---

## 4. `MQReply`: Reply Automatically to `ReplyToQ`

**`MQReply`** reads `MQMD.ReplyToQ` and `MQMD.ReplyToQMgr` from the incoming message instead of hardcoding a destination queue:

1. Caller sends a request with `MQMD.MsgId = 0x1234` and `MQMD.ReplyToQ = '<ReplyToQueueName>'`.
2. Your flow processes the request and reaches `MQReply`, which preserves `MQMD.CorrelId = MsgId` (when `MQMD` headers are copied) so the caller retrieves its exact reply.

> [!WARNING]
> If the incoming message has an empty `ReplyToQ`, `MQReply` throws `BIP2677E`. Ensure callers stamp `ReplyToQ` or validate before calling `MQReply`.

---

**Next:** [HTTP & REST Nodes: HTTPInput, HTTPReply, and HTTPRequest →](#topic-159)

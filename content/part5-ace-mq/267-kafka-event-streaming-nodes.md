---
id: topic-267
slug: kafka-event-streaming-nodes
topicNumber: 267
title: "Apache Kafka Nodes: KafkaConsumer, KafkaProducer & KafkaRead"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport, API, File & Callable Nodes'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Stream events from Apache Kafka topics using KafkaConsumer, publish records dynamically with KafkaProducer, inspect offsets with KafkaRead, and secure SASL/SSL connections via Kafka Policy."
object: "Kafka Event Nodes"
action: "Consume, Produce & Read Topics"
commandName: "KafkaConsumer, KafkaProducer & KafkaRead"
synonyms:
  - "kafkaconsumer"
  - "kafkaproducer"
  - "kafkaread"
  - "kafka policy ace"
  - "bootstrap servers ace"
  - "localenvironment kafka destination"
  - "kafka vs mq ace"
---
# Apache Kafka Nodes: `KafkaConsumer`, `KafkaProducer` & `KafkaRead`

ACE includes built-in **`KafkaConsumer`**, **`KafkaProducer`**, and **`KafkaRead`** nodes so message flows can subscribe to event streams, publish keyed events, or bridge between **IBM MQ / HTTP / Databases** and **Apache Kafka / IBM Event Streams**.

---

## 1. IBM MQ vs. Apache Kafka in ACE

| Criteria | **IBM MQ (`MQInput` / `MQOutput`)** | **Apache Kafka (`KafkaConsumer` / `KafkaProducer`)** |
| :--- | :--- | :--- |
| **Delivery Model** | Message removed from queue once consumed | **Immutable append-only log** — multiple consumer groups replay independently by offset |
| **Ordering & Partitioning** | Queue-level / message-group ordering | Strictly ordered **within each partition** via **Message Key** |
| **XA Transactions** | Native 2-Phase Commit (XA) with databases | At-least-once offset commits (idempotent producers) |
| **Best Use Case** | Banking commands, RPC request/reply, guaranteed single-delivery tasks | High-volume event streaming, CDC audit feeds, fan-out to many downstream analytics/apps |

---

## 2. Core Kafka Nodes & Key Properties

| Node | Position | Key Properties |
| :--- | :--- | :--- |
| **`KafkaConsumer`** | Flow **start** (event trigger) | **Topic name**, **Bootstrap servers**, **Consumer group ID**, **Client ID**, **Commit offset** (`When message is processed` vs `Before flow`) |
| **`KafkaProducer`** | Mid-flow / **publish** | **Topic name**, **Bootstrap servers**, **Ack** (`0`, `1`, `all`), **Key** (optional) |
| **`KafkaRead`** | Mid-flow **point lookup** | Reads a single message at an explicit **Topic + Partition + Offset** |

---

## 3. Dynamic Kafka Topic & Key in ESQL

Set the target topic, partition key (for strict per-customer ordering), or custom Kafka headers in **`OutputLocalEnvironment.Destination.Kafka.Output`** (`Compute mode = LocalEnvironment And Message`):

```esql
BROKER SCHEMA com.acme.events

CREATE COMPUTE MODULE PublishOrderEvent_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();

        -- Route dynamically & partition by customerId so events for the same customer stay ordered
        SET OutputLocalEnvironment.Destination.Kafka.Output.topicName = 'orders.created.v1';
        SET OutputLocalEnvironment.Destination.Kafka.Output.key       = InputRoot.JSON.Data.customerId;

        -- Optional custom Kafka record headers
        SET OutputLocalEnvironment.Destination.Kafka.Output.KafkaHeader.sourceSystem = 'ACE-OrderFlow';

        CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
        SET OutputRoot.JSON.Data = InputRoot.JSON.Data;
        RETURN TRUE;
    END;
END MODULE;
```

*(In downstream flows triggered by **`KafkaConsumer`**, read incoming metadata from `InputLocalEnvironment.Kafka.Input.topicName`, `.partition`, `.offset`, `.key`, and `.KafkaHeader.*`.)*

---

## 4. Production Setup: Kafka Policy + SASL/SSL Credentials

1. Create a **Kafka Policy** in a Policy Project (`MyPolicies/KafkaPolicy.policyxml`) defining **`bootstrapServers`**, **`securityProtocol`** (`SASL_SSL`), **`saslMechanism`** (`SCRAM-SHA-512` or `PLAIN`), and **`securityIdentity`** (`KafkaCred`).
2. Store the username/password in the **ACE Vault** (see [ACE Vault & Credentials](#topic-264)):
   ```bash
   mqsicredentials --work-dir C:\ACE\Server1 --vault-key MyVaultKey \
     --create --credential-type kafka --credential-name KafkaCred \
     --username token --password "<EventStreamsApiKey>"
   ```
3. Set **`Policy`** = `{MyPolicies}:KafkaPolicy` on your Kafka nodes.

---

**See also:** [Policy Projects & Packaging Rules](#topic-139) · [ACE Vault & Credentials](#topic-264) · [IBM MQ Nodes](#topic-154)

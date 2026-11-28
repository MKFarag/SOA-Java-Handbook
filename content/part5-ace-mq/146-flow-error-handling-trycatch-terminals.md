---
id: topic-146
slug: flow-error-handling-trycatch-terminals
topicNumber: 142
title: "Node Terminals and Flow Error Handling (Failure, Catch, TryCatch)"
part: 'Part 5: ACE & MQ'
sectionNumber: 3
sectionTitle: 'Message Flows & Execution Model'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Wire In, Out, Failure, Catch, and Alternate terminals and handle flow errors using rollback, Input Catch, or TryCatch nodes."
object: "Terminals & Error Handling"
action: "Wire Terminals & Handle Errors"
commandName: "Terminals, TryCatch & Catch"
synonyms:
  - "ace terminals"
  - "catch terminal vs failure terminal"
  - "alternate terminal"
  - "out terminal"
  - "trycatch vs catch terminal"
  - "error handling message flow"
  - "exceptionlist"
  - "backout queue"
  - "trycatch node"
---
# Node Terminals and Flow Error Handling (Failure, Catch, TryCatch)
Every node exposes connection pins called **terminals** that control how messages move on success and how errors are caught, rolled back, or recovered.

![Diagram of Input, Processing, and Output node terminals including Out, Failure, Catch, and Alternate](/images/ace/diagram-terminals-wiring.svg)

---

## Node Terminal Reference

| Terminal | Found On | Fires When... |
| :--- | :--- | :--- |
| **In** | Processing & Output nodes | A message arrives from an upstream node |
| **Out** | Input & Processing nodes | The node finishes normally (or `MQOutput` succeeds) |
| **Failure** | Almost every node | **This specific node** throws an error inside itself (e.g., bad XML parse or missing queue) |
| **Catch** | **Input nodes** & **TryCatch** | An **unhandled error** occurred **downstream** and bubbled back to this node |
| **Out1 / Match / Default** | `Compute`, `Route`, `Filter` | Explicit ESQL routing (`PROPAGATE TO TERMINAL 'out1'`) or XPath match |

---

## Flow Error Handling Strategies

![Error handler subflow recording a message in Flow Exerciser](/images/ace/subflow-error-handler-exerciser.png)

| Strategy | How You Wire It | When to Use |
| :--- | :--- | :--- |
| **1. Automatic Rollback (Default)** | Leave `Catch` and `Failure` unwired | Transaction rolls back; MQ restores message to input queue (and moves to Backout Queue after retries) |
| **2. Whole-Flow Catch** | Wire `MQInput.Catch` (and `MQInput.Failure` for input-node parse/header errors) -> `<ErrorSubflowName>` | Centralized `InputExceptionList` logging and HTTP 500 or error-queue output |
| **3. Local `TryCatch` Scope** | Wire `TryCatch.Try` -> risky nodes, `TryCatch.Catch` -> fallback | Optional enrichment call fails, but the flow continues with a fallback response (see [TryCatch, Throw, and Trace Nodes](#topic-165)) |

> [!WARNING]
> **Handled error = Commit:** Once a `Catch` or `Failure` terminal is wired and finishes normally (such as writing to an error queue), ACE treats the transaction as **committed** and removes the original message from the input queue!

---

**Next:** [Message Domains and Parsers (JSON, XMLNSC, DFDL, BLOB, MIME, SOAP) →](#topic-144)

---
id: topic-140
slug: what-is-a-message-flow
topicNumber: 140
title: "Message Flows (.msgflow): Architecture, Creation, and Wiring"
part: 'Part 5: ACE & MQ'
sectionNumber: 3
sectionTitle: 'Message Flows & Execution Model'
sectionDescription: "Message flow creation and wiring, lifecycle and transactions, terminals and error handling, message domains, Flow Exerciser, and flow patterns."
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Understand .msgflow architecture, create a flow, drag Palette nodes, wire terminals, and save cleanly."
object: "Message Flow"
action: "Design, Create & Wire"
commandName: "Message Flow (.msgflow)"
synonyms:
  - "what is message flow"
  - ".msgflow"
  - "flow canvas"
  - "outline view ace"
  - "create message flow"
  - "palette drawers"
  - "create connection dialog"
  - "wire nodes ace"
---
# Message Flows (.msgflow): Architecture, Creation, and Wiring
A **Message Flow (`.msgflow`)** is an event-driven visual pipeline inside an Application. It stays idle using minimal CPU until a message lands on an Input node, executes along wired terminals, and delivers the result.

![Message Flow Canvas showing wired nodes and the Outline bird's-eye view](/images/ace/toolkit-flow-canvas-outline.png)

---

## Anatomy of a Message Flow

1. **Input Node (Trigger):** Listens for incoming data (`MQInput`, `HTTPInput`, `FileInput`).
2. **Processing Nodes (Middle):** Transform, filter, route, enrich, or trace (`Mapping`, `Compute`, `Route`, `Trace`).
3. **Output Node (Delivery):** Delivers the result to a queue, HTTP client, API, or file (`MQOutput`, `HTTPReply`, `FileOutput`).

```text
  [MQInput]  ───(Out)───▶  [Mapping / Compute]  ───(Out)───▶  [MQOutput]
  (Wakes up)                 (Transforms JSON/XML)             (Writes to <OutputQueueName>)
```

- Keep one input trigger per flow where possible for simpler debugging; use the **Outline** view (bottom-left) to navigate large canvases.

---

## Create, Add Nodes, Wire, and Save a Flow

![New Message Flow dialog inside an Application](/images/ace/toolkit-new-message-flow.png)

1. **Create the flow:** Right-click `<ApplicationName>` -> **New -> Message Flow**, enter `<MessageFlowName>`, and click **Finish**.
2. **Drag nodes from the Palette:** Expand drawers such as **IBM MQ** (`MQInput`, `MQOutput`) and **Transformation** (`Mapping`, `Compute`) and drop them onto the canvas.

![ACE Flow Palette showing IBM MQ, Transformation, HTTP, Routing, and File drawers](/images/ace/toolkit-palette-drawers.png)

3. **Wire terminals:** Click a source terminal (`Out`) and target terminal (`In`), **or** right-click the source node -> **Create Connection...** to match terminals cleanly.

![Create Connection dialog linking Output terminal to Input terminal](/images/ace/toolkit-add-connection-dialog.png)

4. **Configure and save:** Set all required properties marked with `*` in **Properties** (e.g., `Queue name`), press **Ctrl + S**, and verify zero red errors remain in the **Problems** tab.

> [!TIP]
> Stay on the **Selection** (arrow) tool at the top of the Palette when dragging nodes, and use right-click -> **Create Connection** when terminal pins are small.

---

**Next:** [Message Execution Lifecycle, Logical Trees, and Transactions →](#topic-142)

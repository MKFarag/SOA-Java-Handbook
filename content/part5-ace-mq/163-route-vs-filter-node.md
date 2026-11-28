---
id: topic-163
slug: route-vs-filter-node
topicNumber: 151
title: "Routing Nodes: Route, Filter, RouteToLabel, and Label"
part: 'Part 5: ACE & MQ'
sectionNumber: 4
sectionTitle: 'Transformation, Routing & Flow Control Nodes'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Branch messages visually with Route (XPath), ESQL Filter, or dynamic jump routing using RouteToLabel and Label nodes."
object: "Routing Nodes"
action: "Route & Branch Messages"
commandName: "Route, Filter, RouteToLabel & Label"
synonyms:
  - "route node ace"
  - "filter node vs route node"
  - "xpath expression builder"
  - "dynamic terminals"
  - "routetolabel"
  - "label node ace"
  - "destination routerlist labelname"
  - "dynamic jump ace"
---
# Routing Nodes: Route, Filter, RouteToLabel, and Label
Routing nodes inspect message content or `LocalEnvironment` and direct messages down specific branches without transforming payload bytes.

![Flow canvas showing a Route node splitting messages into multiple dynamic output terminals](/images/ace/route-node-flow-canvas.png)

---

## Route vs. Filter (Static Content Branching)

| Feature | **Route Node** *(Recommended)* | **Filter Node** |
| :--- | :--- | :--- |
| **Condition syntax** | Visual XPath 1.0 (no ESQL required) | Requires an ESQL module |
| **Output terminals** | **Unlimited** custom named terminals (`VIP`, `EU`, `Default`) | Fixed 3 terminals: `True`, `False`, `Unknown` |
| **Distribution mode** | `First` (stop at 1st match) or `All` (send to every matching terminal) | Single True/False evaluation |

### Configure a `Route` Node

1. Drag **Route** (Routing drawer) onto your flow canvas.
2. In **Properties -> Filter table**, click **Add** to create a named output terminal (e.g., `HighValue`).

![Route node Properties showing Distribution mode and Filter table](/images/ace/route-node-properties.png)

3. Click **Edit...** to build an XPath condition visually with the **XPath Expression Builder**:

![XPath Expression Builder dialog for building visual Route conditions](/images/ace/xpath-expression-builder.png)

> [!TIP]
> Always wire the **`Default`** terminal on `Route` (e.g., to a `Trace` node or error queue) so unmatched messages are never silently dropped.

---

## RouteToLabel and Label (Dynamic Jump Routing)

When you have **10+ possible message types** or operations, use **`RouteToLabel`** to jump by name directly to matching **`Label`** nodes with **no wires required** between them:

```text
  [MQInput] ──▶ [Compute (sets labelName = 'CREATE')] ──▶ [RouteToLabel]

  [Label: 'CREATE'] ──▶ [<Subflow1Name>] ──▶ [MQOutput]
  [Label: 'CANCEL'] ──▶ [<Subflow2Name>] ──▶ [MQOutput]
```

1. In the `Compute` node before `RouteToLabel` (**Compute mode = `LocalEnvironment And Message`**), set the target label name:

```esql
SET OutputLocalEnvironment.Destination.RouterList.DestinationData[1].labelName = InputRoot.JSON.Data.action;
```

2. Place **Label** nodes on the same canvas with **Properties -> Basic -> Label name** matching `CREATE`, `CANCEL`, etc.

> [!WARNING]
> If `labelName` has no matching `Label` node on the canvas, `RouteToLabel` throws `BIP2670E`. Validate allowed actions first or wire `Failure`.

---

**Next:** [FlowOrder Node: Enforce Sequential Branch Execution Order →](#topic-147)

---
id: topic-260
slug: callable-flows-sync-and-async
topicNumber: 260
title: "Callable Flows: Synchronous & Asynchronous (CallableInput, CallableReply, CallableFlowInvoke)"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport, API, File & Callable Nodes'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 5 min read
shortDescription: "Split message flows across Integration Servers or hybrid environments using CallableInput, CallableReply, CallableFlowInvoke, CallableFlowAsyncInvoke, and the ACE Switch Server."
object: "Callable Flows"
action: "Invoke Flows Sync & Async"
commandName: "CallableInput, CallableReply, CallableFlowInvoke & iibswitch"
synonyms:
  - "callable"
  - "callable flow"
  - "callable flows"
  - "CallableInput"
  - "CallableReply"
  - "CallableFlowInvoke"
  - "CallableFlowAsyncInvoke"
  - "CallableFlowAsyncResponse"
  - "Switch Server"
  - "iibswitch"
  - "agentx.json"
  - "endpoint name"
  - "split flows across integration servers"
  - "hybrid cloud ace"
---
# Callable Flows: Synchronous & Asynchronous (`CallableInput`, `CallableReply`, `CallableFlowInvoke`)

A **Callable Flow** lets one message flow call another message flow directly — whether they live in the **same Integration Server**, **different Integration Servers on the same node**, **separate servers on different machines**, or across **on-premises ACE and IBM App Connect on Cloud** — without manually managing queues or HTTP endpoints.

---

## 1. Callable Flows vs. Subflows vs. MQ / HTTP

| Pattern | Runs Where? | When to Choose |
| :--- | :--- | :--- |
| **Subflow (`.subflow`)** | **Same server, same thread** inside the caller flow | Reusable ESQL/Mapping logic inside one application or shared library (see [Subflows](#topic-138)) |
| **Callable Flow** | **Same server OR different Integration Servers / hybrid cloud** | Split processing (e.g., DMZ HTTP flow calling an internal DB/ERP flow) or share a service without exposing REST/MQ |
| **MQ (`MQOutput`/`MQGet`)** | Asynchronous via Queue Manager | Persistent guaranteed delivery, back-pressure buffering, store-and-forward queuing |
| **HTTP (`HTTPRequest`)** | Standard REST/HTTP endpoint | Integrating with external third-party microservices or non-ACE systems |

---

## 2. Two Callable Flow Modes: Synchronous vs. Asynchronous

### Mode A: Synchronous (`CallableFlowInvoke` → `CallableInput` → `CallableReply`)

Caller blocks and waits for the target callable flow to reply before continuing to the next node:

```text
  Calling Flow (App A / Server 1)
  [HTTPInput] ──▶ [CallableFlowInvoke] ──▶ [Compute Reply] ──▶ [HTTPReply]
                         │  ▲
     Target App +        │  │  (Logical Tree + Environment + LocalEnv)
     Endpoint Name       ▼  │
  Callable Flow (App B / Server 2)
                  [CallableInput] ──▶ [DB / ESQL] ──▶ [CallableReply]
```

### Mode B: Asynchronous (`CallableFlowAsyncInvoke` + `CallableFlowAsyncResponse`)

Caller sends the message, immediately finishes its own thread, and a separate flow picks up the response when ready (keeping state in **`UserContext`**):

```text
  Calling Flow 1 (Fire & Continue)
  [HTTPInput] ──▶ [Set UserContext] ──▶ [CallableFlowAsyncInvoke]
                                               │
  Callable Flow (Server 2)                     ▼
  [CallableInput] ──▶ [Long Work] ──▶ [CallableReply]
                                               │
  Calling Flow 2 (Async Callback)              ▼
                  [CallableFlowAsyncResponse] ──▶ [Read InputLocalEnvironment.CallableFlow.AsyncResponse.UserContext]
```

> [!TIP]
> **Asynchronous UserContext:** Before **`CallableFlowAsyncInvoke`**, store correlation data (like `ReplyIdentifier` or `orderId`) under `OutputLocalEnvironment.CallableFlow.Invoke.UserContext.*` (or inside `Environment`). In the callback flow, read it back from `InputLocalEnvironment.CallableFlow.AsyncResponse.UserContext.*`!

---

## 3. Required Node Properties & Matching Rules

| Node | Key Property | Example | Rule |
| :--- | :--- | :--- | :--- |
| **`CallableInput`** | **Endpoint Name \*** | `ValidateCustomerEP` | Unique endpoint name inside the target Application |
| **`CallableReply`** | *(No endpoint needed)* | — | Automatically replies back to the invoking flow's correlation context |
| **`CallableFlowInvoke`** / **`AsyncInvoke`** | **Target Application \*** | `CustomerServiceApp` | Must match the **exact Application name** containing the `CallableInput` flow |
| **`CallableFlowInvoke`** / **`AsyncInvoke`** | **Target Endpoint Name \*** | `ValidateCustomerEP` | Must match **`CallableInput` -> Endpoint Name** |
| **`CallableFlowInvoke`** | **Request timeout (sec)** | `120` | Fails to `Failure`/`Catch` if callable flow does not reply in time |
| **`CallableFlowAsyncResponse`** | **Unique identifier \*** | `ValidateCustomerResp` | Must match the **Unique identifier** set on **`CallableFlowAsyncInvoke`** |

> [!WARNING]
> **Must live inside an Application:** Callable flows must be deployed inside an **Application** (not standalone in a default project or library) because **`Target Application`** is required to route the call!

---

## 4. Dynamic Overrides in ESQL (`LocalEnvironment`)

You can route to different callable applications or endpoints dynamically at runtime in a **`Compute`** node placed before **`CallableFlowInvoke`**:

```esql
BROKER SCHEMA com.acme.routing

CREATE COMPUTE MODULE RouteToCallable_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyEntireMessage();

        -- Dynamically select target application & endpoint (Compute mode = LocalEnvironment And Message)
        IF InputRoot.JSON.Data.region = 'EU' THEN
            SET OutputLocalEnvironment.Destination.CallableFlow.Invoke.applicationName = 'OrderValidationEU_App';
        ELSE
            SET OutputLocalEnvironment.Destination.CallableFlow.Invoke.applicationName = 'OrderValidationUS_App';
        END IF;

        SET OutputLocalEnvironment.Destination.CallableFlow.Invoke.endpointName = 'ValidateOrderEP';
        SET OutputLocalEnvironment.Destination.CallableFlow.Invoke.callPreference = 'RemoteOnly'; -- PreferSameServer | RemoteOnly
        RETURN TRUE;
    END;
END MODULE;
```

---

## 5. Cross-Server & Hybrid Setup (`iibswitch` & `agentx.json`)

- **Same Integration Server:** Calling and callable flows communicate **in memory automatically** — no Switch Server needed.
- **Different Integration Servers (same or different machines):** Both Integration Servers must connect through an **ACE Switch Server** using a generated **`agentx.json`** connectivity file.

```bash
# 1. Create and start the Switch Server (once per environment)
iibswitch create switch
iibswitch start switch

# 2. Generate agentx.json from the Switch Server (or Web UI / App Connect Dashboard)
# 3. Place agentx.json inside each Integration Server's config/switch/ directory:
#    <ServerWorkDir>/config/switch/agentx.json
#    (or <IntegrationNodeWorkPath>/config/<Node>/<Server>/switch/agentx.json)

# 4. Verify Switch connectivity in server.conf.yaml or ACE console log (look for BIP6450I)
```

<details data-type="output">
<summary>Expected Switch Connection Log & Common BIP Errors</summary>

```text
BIP6450I: The integration server 'ServerA' connected to the Switch server.
BIP6451I: Callable flow endpoint 'ValidateCustomerEP' in application 'CustomerServiceApp' registered.

Common troubleshooting:
- BIP4760E / Timeout: Target server is not connected to the same Switch Server, or Target Application / Endpoint Name does not match.
- BIP6458E: Missing or invalid agentx.json credentials/TLS certificates when connecting across machines.
```

</details>

---

**See also:** [Subflows (.subflow): Reusable Flow Blocks](#topic-138) · [HTTP & REST Nodes](#topic-159) · [IBM MQ Nodes](#topic-154)

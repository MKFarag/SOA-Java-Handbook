---
id: topic-266
slug: flow-concurrency-global-cache-xa
topicNumber: 266
title: "Flow Concurrency, Global Cache & Coordinated (XA) Transactions"
part: 'Part 5: ACE & MQ'
sectionNumber: 3
sectionTitle: 'Message Flows & Execution Model'
versionBadge: 'ACE 12.0'
difficulty: Advanced
readingTime: 4 min read
shortDescription: "Scale throughput with Additional Instances and Workload Management policies, choose between SHARED ESQL variables and Embedded Global Cache, and configure XA Coordinated Transactions across MQ and Databases."
object: "Concurrency, Cache & XA"
action: "Scale & Coordinate Transactions"
commandName: "Additional Instances, SHARED ATOMIC, MbGlobalMap & XA"
synonyms:
  - "additional instances ace"
  - "workload management policy"
  - "global cache ace"
  - "mbglobalmap"
  - "shared variable atomic"
  - "coordinated transaction xa ace"
  - "two phase commit mq database"
  - "thread safety esql"
---
# Flow Concurrency, Global Cache & Coordinated (XA) Transactions

When moving from prototype flows to high-traffic production workloads, three architectural knobs matter most: **how many threads process messages**, **where shared state lives safely**, and **whether MQ + Database updates commit atomically**.

---

## 1. Concurrency: `Additional Instances` & Workload Management

By default, a message flow starts with **`Additional instances = 0`** (meaning **1 thread** total per input node).

- **Increase Threads in BAR / Flow Properties / Workload Management Policy:** Setting `Additional instances = 4` gives **5 concurrent threads** (`1 + 4`) pulling from `MQInput` or handling `HTTPInput` requests simultaneously.
- **Keep Threads Safe in ESQL:** Because multiple instances share the same JVM/DataFlowEngine heap, **`SHARED` variables** MUST be initialized or mutated inside a **`BEGIN ATOMIC ... END;`** block so two threads never collide or populate a lookup cache twice!

```esql
DECLARE CurrencyCache SHARED ROW;

CREATE COMPUTE MODULE LookupRate_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();

        -- Thread-safe lazy load across Additional Instances
        IF NOT EXISTS(CurrencyCache.loaded) THEN
            BEGIN ATOMIC
                IF NOT EXISTS(CurrencyCache.loaded) THEN
                    SET CurrencyCache.rates[] = PASSTHRU('SELECT CODE, RATE FROM CURRENCY_RATES');
                    SET CurrencyCache.loaded  = TRUE;
                END IF;
            END;
        END IF;

        SET OutputRoot.JSON.Data.rateCount = CARDINALITY(CurrencyCache.rates[]);
        RETURN TRUE;
    END;
END MODULE;
```

---

## 2. Caching Options: `SHARED ROW` vs. Embedded Global Cache vs. Redis

| Cache Mechanism | Scope | Best For |
| :--- | :--- | :--- |
| **ESQL `SHARED` variable** | **Single flow** inside **one Integration Server** | Fast static/semi-static reference lookups (`< 50 MB`) read in ESQL |
| **ACE Embedded Global Cache** (`MbGlobalMap` / JavaCompute) | **Shared across multiple Integration Servers** in a topology | Cross-server correlation IDs, dynamic tokens, or shared counters without an external server |
| **External Redis / Database** | **Cluster-wide & persistent** across restarts/clouds | Multi-region state, TTL-evicted sessions, large shared caches |

*(To enable Embedded Global Cache on an Integration Server, configure `GlobalCache` in `server.conf.yaml` with `cacheOn: true` or attach a Global Cache Policy.)*

---

## 3. Local vs. Coordinated (XA) Transactions

| Transaction Mode | How It Works | When to Use |
| :--- | :--- | :--- |
| **Local (Default, `Coordinated Transaction = unchecked`)** | Each resource (MQ Queue Manager, ODBC DB) commits its own local transaction independently | Single-resource flows, HTTP-only flows, or idempotent retries |
| **Coordinated / Global XA (`Coordinated Transaction = checked`)** | **IBM MQ acts as the XA Transaction Coordinator** (2-Phase Commit across MQ + DB2/Oracle/SQL Server) | Financial transfers where reading an MQ message **and** inserting into a DB table **must both commit or both roll back together** |

### Checklist to Enable XA Coordinated Transactions
1. In your BAR file / Flow properties, check **`Coordinated Transaction`** = `true` (and set `Transaction mode = Yes` on **`MQInput`** / **`MQOutput`**).
2. On the Integration Node (`mqsicreatebroker -q <QMGR>`), link the Queue Manager acting as the XA Coordinator.
3. Configure an **`XAResourceManager`** stanza in IBM MQ's **`qm.ini`** pointing to the ACE ODBC/JDBC XA switch load file so MQ coordinates the database resource manager.

> [!WARNING]
> **XA Overhead:** Coordinated 2-Phase Commit adds network round-trips and lock duration between MQ and the database. Only enable `Coordinated Transaction` when strict multi-resource atomicity is required — otherwise design idempotent consumers with Local transactions for higher throughput.

---

**See also:** [Message Execution Lifecycle & Transactions](#topic-142) · [Variables (`DECLARE`, `SHARED`, `EXTERNAL`)](#topic-223) · [Production Best Practices](#topic-244)

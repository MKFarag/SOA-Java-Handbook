---
id: topic-170
slug: connect-by-mqendpoint-policy
topicNumber: 159
title: "Connect MQ Nodes via MQEndpoint Policy (Setup & Decision Matrix)"
part: 'Part 5: ACE & MQ'
sectionNumber: 6
sectionTitle: 'ACE–IBM MQ Connectivity'
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Create an MQEndpoint Policy Project for multi-environment MQ connectivity and decide between direct QMGR names and policies."
object: "MQEndpoint Policy"
action: "Configure & Compare"
commandName: "MQEndpoint Policy"
synonyms:
  - "mqendpoint policy"
  - "policy project mq"
  - "bar editor manage mq"
  - "connect ace to remote mq"
  - "queue manager name vs mqendpoint policy"
  - "when to use mqendpoint"
  - "defaultqueuemanager"
---
# Connect MQ Nodes via MQEndpoint Policy (Setup & Decision Matrix)
An **`MQEndpoint` Policy** stores IBM MQ host, port, queue manager, channel, and security identity in an XML policy file — decoupled from your message flow so the same Application BAR runs across DEV, UAT, and PROD.

![BAR Editor Manage view configuring or overriding MQ policy settings](/images/ace/bar-editor-manage-mq.png)

---

## Create and Attach an `MQEndpoint` Policy (4 Steps)

1. In Toolkit: **New -> Policy Project** -> name it `<PolicyProjectName>`.
2. Right-click `<PolicyProjectName>` -> **New -> Policy** -> name it `<PolicyName>`.
3. Set **Type = `MQEndpoint`**, **Template = `MQEndpoint`**, and configure:
   - **Connection:** `CLIENT` (remote TCP) or `LOCAL` (same machine)
   - **Queue manager name:** `<QueueManagerName>`
   - **Queue manager host name:** `<HostName>` *(for `CLIENT`)*
   - **Listener port number:** `1414` *(for `CLIENT`)*
   - **Channel name:** `SYSTEM.DEF.SVRCONN` *(for `CLIENT`)*
4. On your **`MQInput` / `MQOutput`** node -> **Properties -> Policy -> Policy**, set:

```text
{<PolicyProjectName>}:<PolicyName>
```

Deploy the exact same Application BAR across environments and deploy an environment-specific `<PolicyProjectName>` Policy Project per server.

> [!TIP]
> Need channel authentication or TLS? Set **`Security identity`** in the `MQEndpoint` policy and run `mqsisetdbparms <Node> -n mq::<SecurityIdentityName> -u <UserName> -p <Password>`.

---

## Decision Matrix: Direct QMGR Name vs. `MQEndpoint` Policy

| Criteria | Direct Queue Manager Name (on Node / `-q`) | **`MQEndpoint` Policy** |
| :--- | :--- | :--- |
| **Setup speed** | Fastest for single-PC local dev | ~2 minutes |
| **Remote MQ server (another IP/container)** | Hardcodes connection details in flow | **Recommended** (host/port/channel live in policy) |
| **Multi-env (DEV / UAT / PROD)** | Requires BAR overrides or rebuild | **Recommended** (1 app BAR + 1 policy per env) |
| **Independent Integration Server** | Requires `server.conf.yaml` `defaultQueueManager` | **Supported natively** |

---

**Next Section — Integration Nodes & Integration Servers:** [Integration Node Lifecycle (mqsicreatebroker, mqsistart, mqsistop, mqsideletebroker) →](#topic-178)

---
id: topic-208
slug: mq-server-connection-channels
topicNumber: 175
title: "Server-Connection Channels (SVRCONN) and Channel Authentication (CHLAUTH, setmqaut)"
part: 'Part 5: ACE & MQ'
sectionNumber: 10
sectionTitle: 'IBM MQ Networking, Security & Message Testing'
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Define and monitor SVRCONN client channels and configure IBM MQ channel authentication and permissions using CHLAUTH, CONNAUTH, and setmqaut."
object: "SVRCONN Channel & Security"
action: "Configure Channel & Auth"
commandName: "DEFINE CHANNEL(SVRCONN), SET CHLAUTH & setmqaut"
synonyms:
  - "svrconn channel"
  - "define channel chlname svrconn"
  - "display chstatus"
  - "client connection channel mq"
  - "mq chlauth 2035"
  - "set chlauth runmqsc"
  - "mqrc 2035 admin blocked"
  - "refresh security mq"
---
# Server-Connection Channels (SVRCONN) and Channel Authentication (CHLAUTH, setmqaut)
Once a TCP listener port (such as `1414`) is running, remote ACE client flows and tools connect through a **Server-Connection (`SVRCONN`) channel**, governed by IBM MQ channel authentication (**`CHLAUTH`**) and object permissions (**`setmqaut`**).

---

## 1. Define & Monitor a `SVRCONN` Channel (`runmqsc`)

```text
* Create a client connection channel for ACE & external apps
DEFINE CHANNEL('<ChannelName>') CHLTYPE(SVRCONN) TRPTYPE(TCP) DESCR('ACE client channel') REPLACE

* Check live active client connections
DISPLAY CHSTATUS('<ChannelName>')
```

<details data-type="output">
<summary>Expected Output</summary>

```text
AMQ8014I: IBM MQ channel created.
```

</details>

Match these exact case-sensitive values inside your ACE [`MQEndpoint` policy](#topic-170): **Queue manager name** (`<QueueManagerName>`), **Host** (`<HostName>`), **Port** (`1414`), and **Channel name** (`<ChannelName>`).

---

## 2. Channel Authentication & Permissions (`CHLAUTH`, `CONNAUTH`, `setmqaut`)

IBM MQ ships **secure by default**: remote connections using privileged/admin accounts or blocked `SYSTEM.*` channels fail with **`MQRC 2035 (MQRC_NOT_AUTHORIZED)`**.

| Environment | Recommended Setup |
| :--- | :--- |
| **Staging / Production** | Create a dedicated non-admin OS/LDAP user (`<UserName>`), map via `SET CHLAUTH`, and configure TLS + `mqsisetdbparms` |
| **Isolated Local Dev Lab** | Scope access to your app channel (`<ChannelName>`) via `SET CHLAUTH` |

Inspect [`AMQERR01.LOG`](#topic-173) first to see the exact blocked user and rule, then apply scoped rules:

```text
* Map client user '<UserName>' on <ChannelName> (inside runmqsc)
SET CHLAUTH('<ChannelName>') TYPE(USERMAP) CLNTUSER('<UserName>') USERSRC(MAP) MCAUSER('<UserName>') ACTION(ADD)
REFRESH SECURITY(*)
```

Grant queue permissions in your OS shell via `setmqaut`:

```bash
setmqaut -m <QueueManagerName> -t qmgr -p <UserName> +connect +inq
setmqaut -m <QueueManagerName> -n <InputQueueName> -t queue -p <UserName> +get +browse +inq
```

> [!WARNING]
> **Never disable `CHLAUTH` or `CONNAUTH` on shared or production servers** — doing so exposes every queue on port `1414` to unauthenticated administrative access.

---

**Next:** [Test, Consume, and Browse MQ Queues from CLI (amqsput, amqsget, amqsbcg) →](#topic-210)

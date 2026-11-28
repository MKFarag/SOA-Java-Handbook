---
id: topic-173
slug: common-mq-connection-errors
topicNumber: 185
title: "Troubleshoot IBM MQ Errors (MQRC Codes, AMQERR01.LOG, and mqrc)"
part: 'Part 5: ACE & MQ'
sectionNumber: 12
sectionTitle: 'Monitoring, Tracing & Troubleshooting'
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Diagnose common MQRC connection errors (2059, 2058, 2085, 2035, 2538), decode codes with mqrc, and locate AMQERR01.LOG on Windows and Linux."
object: "MQ Troubleshooting & Logs"
action: "Diagnose & Resolve"
commandName: "MQRC Codes, AMQERR01.LOG & mqrc"
synonyms:
  - "mqrc 2059"
  - "mqrc 2058"
  - "mqrc 2085"
  - "mqrc 2035"
  - "mqrc 2538"
  - "bip8018e"
  - "amqerr01.log"
  - "var mqm qmgrs errors"
  - "mq error log location"
  - "mqrc lookup"
---
# Troubleshoot IBM MQ Errors (MQRC Codes, AMQERR01.LOG, and mqrc)
Whenever IBM MQ rejects a connection or fails to boot, it returns a 4-digit **`MQRC` (Reason Code)** and writes full diagnostics into **`AMQERR01.LOG`**.

---

## Common `MQRC` Connection Error Codes

| Code | Official Name | Plain-English Cause | Exact Fix |
| :--- | :--- | :--- | :--- |
| **`2059`** | `MQRC_Q_MGR_NOT_AVAILABLE` | Queue Manager is **stopped**, or wrong host/port in `CLIENT` mode | Start QMGR (`strmqm <QueueManagerName>`) or verify Listener port `1414` is running |
| **`2058`** | `MQRC_Q_MGR_NAME_ERROR` | Typo/case mismatch in Queue Manager name or Node is unlinked | Verify exact case via `dspmq`; check `MQEndpoint` / `-q` spelling |
| **`2085`** | `MQRC_UNKNOWN_OBJECT_NAME` | Queue does not exist on that Queue Manager | Run `runmqsc <QueueManagerName>` -> `DISPLAY QLOCAL(*)` and `DEFINE QLOCAL('<InputQueueName>')` |
| **`2035`** | `MQRC_NOT_AUTHORIZED` | `CHLAUTH`, `CONNAUTH`, or `setmqaut` blocked the user | Check `AMQERR01.LOG` for blocked user/rule; configure `SET CHLAUTH` / `setmqaut` |
| **`2538`** | `MQRC_HOST_NOT_AVAILABLE` | Firewall blocked port `1414`, wrong IP, or Listener stopped | Start listener in `runmqsc`: `START LISTENER('<ListenerName>')` |

> [!TIP]
> **`BIP8018E`** during `mqsistart` means the Integration Node's linked Queue Manager does not exist or failed to start locally — check `dspmq` first.

---

## Where to Find `AMQERR01.LOG` (Read Bottom-Up)

| OS | Queue Manager Error Log | System-Wide Error Log |
| :--- | :--- | :--- |
| **Windows** | `C:\ProgramData\IBM\MQ\qmgrs\<QMGR>\errors\AMQERR01.LOG` | `C:\ProgramData\IBM\MQ\errors\AMQERR01.LOG` |
| **Linux / Container** | `/var/mqm/qmgrs/<QMGR>/errors/AMQERR01.LOG` | `/var/mqm/errors/AMQERR01.LOG` |

*(IBM MQ rotates logs cleanly: `AMQERR01.LOG` is active; `02` and `03` hold older rollovers.)*

```bash
# Tail the latest 30 log lines on Linux
tail -n 30 /var/mqm/qmgrs/<QueueManagerName>/errors/AMQERR01.LOG

# Decode any 4-digit MQRC or AMQ error code in terminal
mqrc 2035
```

<details data-type="output">
<summary>Sample AMQERR01.LOG &amp; mqrc Output</summary>

```text
      2035  0x000007f3  MQRC_NOT_AUTHORIZED

----- amqzfema.c : 1492 -------------------------------------------------------
AMQ9777E: Channel was blocked
EXPLANATION: The inbound connection to channel '<ChannelName>' from host '<ClientIpAddress>' was blocked by CHLAUTH rule...
```

</details>

---

**Next Part — ESQL:** [Introduction: Compute, Filter & Database Nodes →](#topic-220)

---
id: topic-214
slug: mq-commands-cheat-sheet
topicNumber: 209
title: "IBM MQ CLI Commands Quick Reference"
part: 'Part 5: ACE & MQ'
sectionNumber: 10
sectionTitle: 'IBM MQ Networking, Security & Message Testing'
versionBadge: 'IBM MQ 9.4'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "One-page copy-paste reference for all IBM MQ OS commands, runmqsc object commands, and amqs sample testing tools."
object: "IBM MQ CLI"
action: "Command Lookup"
commandName: "IBM MQ CLI Reference"
synonyms:
  - "mq commands cheat sheet"
  - "runmqsc commands list"
  - "amqsput amqsget amqsbcg"
---

# IBM MQ CLI Commands Quick Reference

Replace `<QueueManagerName>` with your Queue Manager name and `<InputQueueName>` / `<OutputQueueName>` with your queue names.

---

## OS Shell Commands (CMD / Bash)

| Task | Command |
| :--- | :--- |
| Check Queue Managers & statuses | `dspmq` |
| Check MQ version | `dspmqver` |
| Create QMGR & set default | `crtmqm -q <QueueManagerName>` |
| Start / Stop QMGR | `strmqm <QueueManagerName>` / `endmqm -w <QueueManagerName>` |
| Delete QMGR | `dltmqm <QueueManagerName>` |
| Open MQSC admin prompt | `runmqsc <QueueManagerName>` |
| Send / Get / Browse test msg | `amqsput <InputQueueName> <QueueManagerName>` / `amqsget <OutputQueueName> <QueueManagerName>` / `amqsbcg <InputQueueName> <QueueManagerName>` |
| Translate MQRC code | `mqrc 2035` |

---

## Inside `runmqsc <QueueManagerName>`

| Task | MQSC Command |
| :--- | :--- |
| Create local queue | `DEFINE QLOCAL('<InputQueueName>') DEFPSIST(YES) MAXDEPTH(50000) REPLACE` |
| List user queues + depth | `DISPLAY QLOCAL(*) WHERE(NAME NS 'SYSTEM.') CURDEPTH` |
| Who has queue open (`PID`)? | `DISPLAY QSTATUS('<InputQueueName>') TYPE(HANDLE) APPLTAG PID` |
| Empty all messages in queue | `CLEAR QLOCAL('<InputQueueName>')` |
| Create & start port 1414 listener | `DEFINE LISTENER('<ListenerName>') TRPTYPE(TCP) PORT(1414) CONTROL(QMGR) REPLACE` + `START LISTENER('<ListenerName>')` |
| Find active listener & port | `DISPLAY LSSTATUS(*) PORT STATUS` |
| List all defined listeners | `DISPLAY LISTENER(*) PORT CONTROL` |
| Change existing listener port | `STOP LISTENER('<ListenerName>')` + `ALTER LISTENER('<ListenerName>') TRPTYPE(TCP) PORT(1414)` + `START LISTENER('<ListenerName>')` |
| Create remote client channel | `DEFINE CHANNEL('<ChannelName>') CHLTYPE(SVRCONN) TRPTYPE(TCP) REPLACE` |
| Exit `runmqsc` | `END` |

---

**Next Section — Database Connectivity (SQL Server, ODBC & JDBC):** [ODBC vs JDBC in ACE and SQL Server Network Prerequisites →](#topic-215)

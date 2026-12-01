---
id: topic-263
slug: timer-and-scheduler-nodes
topicNumber: 263
title: "Scheduled & Timer Flows: Scheduler, TimeoutNotification & TimeoutControl"
part: 'Part 5: ACE & MQ'
sectionNumber: 4
sectionTitle: 'Transformation, Routing & Flow Control Nodes'
versionBadge: 'ACE 12.0.7+'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Trigger cron or interval jobs with the modern Scheduler node, or build dynamic one-shot and recurring delays using TimeoutNotification and TimeoutControl."
object: "Timer & Scheduler Nodes"
action: "Schedule Periodic & Delayed Flows"
commandName: "Scheduler, TimeoutNotification & TimeoutControl"
synonyms:
  - "scheduler node ace"
  - "cron job ace"
  - "timeoutnotification"
  - "timeoutcontrol"
  - "scheduled message flow"
  - "localenvironment timeoutrequest"
  - "polling timer ace"
---
# Scheduled & Timer Flows: `Scheduler`, `TimeoutNotification` & `TimeoutControl`

When a message flow needs to wake up on a **schedule** (every 5 minutes, daily at 02:00 AM, or on weekdays) or execute a **delayed callback** after an event, ACE gives you two mechanisms: the modern **`Scheduler`** node (ACE 12.0.7+) and the classic **`TimeoutNotification` + `TimeoutControl`** pair.

---

## 1. `Scheduler` vs. `TimeoutNotification` / `TimeoutControl`

| Feature | **`Scheduler` Node** *(ACE 12.0.7+)* | **`TimeoutNotification` + `TimeoutControl`** |
| :--- | :--- | :--- |
| **Best For** | Fixed intervals or **Calendar / Cron schedules** | **Dynamic runtime timers** (retry after 30s, cancel timer by ID) |
| **Calendar / Timezone** | Built-in **Minute / Hour / Day / Week / Month** & Timezone picker | Interval in seconds only (`Automatic` mode) or dynamic timestamps |
| **Dynamic Cancel / Replace** | Static configuration (plus Policy override) | Full runtime `SET` / `CANCEL` control via `TimeoutControl` |
| **Persistence Across Restart** | Fires on schedule upon server start | Persistent across server restarts when backed by **IBM MQ** (`Unique identifier` uses MQ queues) |

---

## 2. Mode 1: `Scheduler` Node (Cron & Repeat Intervals)

```text
  [Scheduler (Every 5 min / Daily 02:00)] ──▶ [Compute: prepare query] ──▶ [HTTPRequest / DB]
```

Configure in **Properties -> Basic**:
- **Schedule type = `Repeat interval`:** Choose `5` + `Minutes` (or `Hours`, `Seconds`).
- **Schedule type = `Calendar`:** Run at specific hours/minutes, specific days of week (e.g. Mon–Fri at `09:00`), with an explicit **Time zone** (`Africa/Cairo`, `UTC`, etc.).
- **Output message tab:** Emit an empty trigger, a **`Scheduler`** JSON metadata payload (current + last execution timestamps), or a custom message assembly.

---

## 3. Mode 2: Dynamic Delay / Retry via `TimeoutControl` + `TimeoutNotification`

Use this pattern when an event at `T0` needs to trigger a follow-up check `N` seconds later (for example, checking payment settlement after 60 seconds, or cancelling the timer if a webhook arrives earlier):

```text
  Flow Branch A (Schedule / Cancel Timer):
  [MQInput] ──▶ [Compute: build TimeoutRequest] ──▶ [TimeoutControl (Unique ID = 'PAY_CHECK')]

  Flow Branch B (Timer Fires):
  [TimeoutNotification (Unique ID = 'PAY_CHECK', Mode = Controlled)] ──▶ [Compute: check status]
```

### Build a Dynamic `TimeoutRequest` in ESQL (`Compute mode = LocalEnvironment And Message`)

```esql
BROKER SCHEMA com.acme.timers

CREATE COMPUTE MODULE SchedulePaymentCheck_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyEntireMessage();

        -- Trigger once, 60 seconds from now; store any payload you want returned when it fires
        SET OutputLocalEnvironment.TimeoutRequest.Action     = 'SET';       -- or 'CANCEL'
        SET OutputLocalEnvironment.TimeoutRequest.Identifier = 'CHK_' || InputRoot.JSON.Data.paymentId;
        SET OutputLocalEnvironment.TimeoutRequest.StartDate  = 'TODAY';
        SET OutputLocalEnvironment.TimeoutRequest.StartTime  = CURRENT_TIME + INTERVAL '60' SECOND;
        SET OutputLocalEnvironment.TimeoutRequest.Count      = 1;           -- 1 = one-shot; -1 = infinite
        SET OutputLocalEnvironment.TimeoutRequest.Interval   = 60;
        SET OutputLocalEnvironment.TimeoutRequest.AllowOverwrite = TRUE;
        RETURN TRUE;
    END;
END MODULE;
```

> [!WARNING]
> **High Availability & Multi-Instance Gotcha:** If you deploy the same `Scheduler` or `Automatic` `TimeoutNotification` flow onto **two separate Integration Servers**, **both servers will fire independently** unless coordinated by an external lock (database row lock / Redis / MQ Queue Manager trigger) or run on an active-passive server pair.

---

**See also:** [FlowOrder Node](#topic-147) · [Aggregation Nodes (Fan-Out / Fan-In)](#topic-166) · [Common Flow Patterns](#topic-148)

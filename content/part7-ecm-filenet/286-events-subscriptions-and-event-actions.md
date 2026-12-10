---
id: topic-286
slug: events-subscriptions-and-event-actions
topicNumber: 286
title: 'Events, Subscriptions & Event Actions'
part: 'Part 7: ECM & FileNet'
sectionNumber: 5
sectionTitle: 'Automation, Libraries & Java API'
sectionDescription: >-
  Automate repository rules in FileNet P8 using Code Modules, Event Actions,
  Subscriptions, official Jace Java libraries, and clean EventActionHandler code.
versionBadge: FileNet P8 5.7
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Connect Code Modules, Event Actions, and Class Subscriptions to react
  automatically when documents are created, checked in, or updated.
prerequisites:
  - 'ICN Repositories, Desktops & Themes'
object: Event Subscription
action: Trigger Handler
commandName: Events Actions & Subscriptions
synonyms:
  - Code Module
  - Event Action
  - Subscription
  - Creation Event
  - Asynchronous Event
  - Update Event loop
---

# Events, Subscriptions & Event Actions

Manual data entry misses edge cases. When a bank requires every uploaded document to carry a unique `SerialNumber`, compute a `ClosureDate`, or auto-file into `/YYYY/MM/DD/<StaffNo>`, FileNet executes Java code automatically inside **Content Platform Engine (CPE)**.

![FileNet Event Action & Subscription Execution Flow](/images/ecm/diagram-event-subscription-flow.svg)

---

## The 3-Piece Wiring Chain

| Piece | ACCE Location | What It Stores |
| :--- | :--- | :--- |
| **1. Code Module** | `Events, Actions, Processes > Code Modules` *(or uploaded inline during Event Action setup)* | Your compiled `.jar` containing the custom `EventActionHandler` class |
| **2. Event Action** | `Events, Actions, Processes > Event Actions` | Links a **Java class handler name** (`com.enterprise.filenet.events.SerialNumberHandler`) to a Code Module |
| **3. Subscription** | `Document Class > Subscriptions` *(or Object Store `Subscriptions`)* | Binds **Target Class** + **Subscribed Events** (e.g. `Creation Event`, `Checkin Event`) + **Event Action** |

---

## Synchronous vs. Asynchronous Execution

On the Subscription's behavior settings, one checkbox decides timing and rollback semantics:

| Mode | Checkbox State (`Run synchronously`) | Behavior | When to Use |
| :--- | :---: | :--- | :--- |
| **Asynchronous** *(Default)* | Unchecked | CPE commits the user's upload first, queues an event job, then runs Java milliseconds later. In ICN, refresh Properties to see generated values | Audit updates, notifications, non-blocking enrichment (`SerialNumber`, `ClosureDate`, auto-filing) |
| **Synchronous** | Checked | Java executes **inside the same database transaction** before the user receives `200 OK`; throwing `EngineRuntimeException` rolls back upload | Strict validation rules that must reject invalid documents immediately |

---

## Critical Pitfall: The Self-Triggering `Update Event` Loop

> [!CAUTION]
> **Never Bind a `doc.save()` Handler to `Update Event` Without Guards:** If a Subscription listens to **`Update Event`** and your Java handler calls `doc.save()`, writing the updated property triggers **`Update Event` again** — creating an infinite loop! Bind enrichment handlers strictly to **`Creation Event`** (or **`Checkin Event`**) and always check whether the target property is already populated before saving.

Also verify in `Document Class > Property Definitions` that any property modified asynchronously by Java is **`Read/Write`** (see [Property Templates & Definitions →](#topic-276)) — **`Settability = Read Only`** blocks your handler's `doc.save()` after creation!

Next, download the required FileNet JARs and configure Eclipse or CLI builds cleanly in [FileNet Libraries & Eclipse Setup →](#topic-287).

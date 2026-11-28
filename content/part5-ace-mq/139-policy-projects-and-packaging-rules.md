---
id: topic-139
slug: policy-projects-and-packaging-rules
topicNumber: 139
title: "Policy Projects and Resource Packaging Rules"
part: 'Part 5: ACE & MQ'
sectionNumber: 2
sectionTitle: 'ACE Toolkit, Applications, Libraries & Policies'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Keep environment settings (DEV/UAT/PROD hosts, queues, URLs) out of your flow using Policy Projects."
object: "Policy Project"
action: "Externalize Configuration"
commandName: "Policy Project"
synonyms:
  - "policy project ace"
  - "mqendpoint policy project"
  - "new menu application subflow policy"
  - "dev uat prod config"
---
# Policy Projects and Resource Packaging Rules

Never hardcode production queue managers, database hosts, or external URLs inside a flow. Put environment settings inside a **Policy Project** so the exact same BAR code works in DEV, UAT, and PROD.

![New menu inside an Application showing Message Flow, Mapping, Subflow, and Policy options](/images/ace/toolkit-app-new-menu.png)

---

## What Goes Where? (Quick Packaging Guide)

| What You Are Creating | Put It In... | Why |
| :--- | :--- | :--- |
| Main business pipeline (`.msgflow`) | **Application** | Isolated deployable runtime unit |
| Shared schemas / subflows / common ESQL | **Shared Library** | Deploy once, update without rebuilding apps |
| App-specific helper files | **Static Library** (or inside the App) | Version-locked with that one App |
| Queue Manager host, port, DB credentials, URLs | **Policy Project** | Change per environment without touching flows |

---

## How a Policy Works at Runtime

1. In the Toolkit: **New -> Policy Project** (`<PolicyProjectName>`), then create a Policy (such as [`MQEndpoint`](#topic-170) or `HTTPRequest`).
2. Reference it on your flow node using `{PolicyProjectName}:PolicyName` (e.g., `{<PolicyProjectName>}:OrderMQ`).
3. Deploy the Policy Project to the Integration Server. To switch environments later, update only the Policy XML and redeploy the Policy Project.

> [!TIP]
> If you don't set a Policy Project explicitly on a server, ACE looks in the server's **Default Policy Project** set in [`server.conf.yaml`](#topic-186).

---

**Next Section — Message Flows & Execution Model:** [Message Flows (.msgflow): Architecture, Creation, and Wiring →](#topic-140)

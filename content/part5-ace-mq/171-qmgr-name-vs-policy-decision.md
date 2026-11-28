---
id: topic-171
slug: qmgr-name-vs-policy-decision
topicNumber: 175
title: "Queue Manager Name vs MQEndpoint Policy"
part: 'Part 5: ACE & MQ'
sectionNumber: 6
sectionTitle: 'ACE–IBM MQ Connectivity'
versionBadge: 'ACE 12.0 / MQ 9.4'
difficulty: Beginner
readingTime: 2 min read
shortDescription: "Quick decision matrix comparing direct QMGR connection on the node against an MQEndpoint policy."
object: "MQ Connection Strategy"
action: "Compare Options"
commandName: "Direct QMGR vs MQEndpoint Policy"
synonyms:
  - "queue manager name vs mqendpoint policy"
  - "when to use mqendpoint"
  - "defaultqueuemanager"
---
# Queue Manager Name vs MQEndpoint Policy

Compare direct Queue Manager properties on MQ nodes against externalized `MQEndpoint` policies.

---

## Side-by-Side Comparison

| Criteria | Direct Queue Manager Name (on Node / `-q`) | **`MQEndpoint` Policy** |
| :--- | :--- | :--- |
| **Setup speed** | 10 seconds | 2 minutes |
| **Remote MQ server (another IP/container)** | Clunky (hardcoded IP in flow) | **Best** (host/port/channel live in policy) |
| **Multi-env (DEV / UAT / PROD)** | Must edit BAR overrides or rebuild | **Best** (1 code BAR + 1 policy per env) |
| **Works with Independent Server?** | Needs `server.conf.yaml` `defaultQueueManager` | **Yes, natively** |

---

## Simple Rule

- Learning locally on your laptop with `MQ` and `ACE` on the same Windows PC? **Direct local QMGR** (via `-q` or leaving it empty) is totally fine.
- Building for containers, remote MQ, or real company environments? **Always use `MQEndpoint` Policy**.

---

**Next Section — Integration Nodes & Integration Servers:** [Create and Delete Integration Nodes (mqsicreatebroker, mqsideletebroker) →](#topic-178)

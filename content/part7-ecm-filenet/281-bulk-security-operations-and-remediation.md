---
id: topic-281
slug: bulk-security-operations-and-remediation
topicNumber: 281
title: Bulk Security Operations & Remediation
part: 'Part 7: ECM & FileNet'
sectionNumber: 3
sectionTitle: 'Security, ACLs & Bulk Remediation'
versionBadge: FileNet P8 5.7
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Follow a safe 6-step production playbook for fixing permissions across hundreds
  of documents in ACCE using SearchSQL, a control doc, a 1-doc pilot, and rollback.
prerequisites:
  - 'Document Permissions & #CREATOR-OWNER'
object: Batch Security Job
action: Remediate ACLs
commandName: Actions > Batch Operations > Security
synonyms:
  - Bulk security
  - Batch Operations Security
  - Add Replace Remove ACL
  - Pilot validation
  - Remediation rollback
---

# Bulk Security Operations & Remediation

Fixing ACLs manually on 5 documents is fine. Fixing ACLs on 5,000 existing invoices by clicking each document would take days — and making a mistake in **Replace** mode on 5,000 rows without a safeguard can lock an entire department out.

ACCE provides **`Actions > Batch Operations > Security`** directly on top of SearchSQL results. Follow this disciplined 6-step playbook before ever running bulk security changes.

---

## The 6-Step Safe Remediation Workflow

| Step | Action | Why It Protects Production |
| :--- | :--- | :--- |
| **1. Scope with SearchSQL** | Write a strict `SELECT This, DocumentTitle ... WHERE ...` query and inspect total matching rows | Guarantees zero unrelated documents sneak into the target set |
| **2. Pick a Pilot + Control** | Designate **1 Pilot Doc** (`Doc #1`) and **1 Untouched Control Doc** (excluded via `AND Id <> {..}`) | Lets you prove changes applied to the pilot while untouched docs stayed intact |
| **3. Record Baseline ACLs** | Screenshot or log every existing `Direct`, `Inherited`, and admin grant on Pilot & Control | Needed for auditing and instant manual/batch rollback |
| **4. Run 1-Doc Pilot Batch** | Restrict query to Pilot `Id`, open `Actions > Batch Operations > Security`, apply new ACL | Isolates risk to a single test record before touching the rest of the batch |
| **5. Execute Main Batch + Verify** | Re-run on remaining documents (`Doc #2..#N`) and test live sign-in as Viewer/Editor | Confirms both ACCE metadata and real end-user ICN behavior match the policy |
| **6. Keep Rollback Ready** | Know exact inverse operations (`Remove` added grants / re-`Add` original grants) | Eliminates panic if business owners request reversal |

---

## Batch Operations Security Modes Explained

When ACCE opens **Batch Operations > Security**, choose carefully between three modes:

| Mode | Effect on Existing Direct ACLs | Risk Level | When to Use |
| :--- | :--- | :--- | :--- |
| **Add** | Appends new principals while keeping existing permissions untouched | **Low** | Adding a newly formed `FinanceViewers` group without disrupting current owners |
| **Remove** | Removes only the specified principal entries from matching docs | **Medium** | Cleaning up `#AUTHENTICATED-USERS` or legacy temporary groups |
| **Replace** | **Wipes existing direct entries** and writes the new list instead | **High** | Full ACL standardization — double-check admin groups remain included! |

> [!CAUTION]
> **Pilot Before Production:** Never apply **Remove** or **Replace** across thousands of rows on your first click. Run the 1-document Pilot batch first (as practiced in [Lab 5: Bulk Security Remediation →](#topic-295)), check the Pilot ACL vs. Control ACL, and test user access in ICN before applying to the full population.

Next, shift from security to finding documents quickly in [FileNet Search Methods & Full-Text CBR →](#topic-282).

---
id: topic-295
slug: lab-05-bulk-security-remediation-find-and-fix
topicNumber: 295
title: 'Lab 5: Bulk Security Remediation (Find & Fix)'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 05
difficulty: Intermediate
readingTime: 5 min read
shortDescription: >-
  Locate staged gap docs (OLD-001..003 vs NEW-001 control) using SearchSQL, test a
  1-doc Pilot via Batch Operations > Security, execute main batch, and verify in ICN.
prerequisites:
  - 'Lab 4: Simple Search & ACCE SearchSQL'
  - 'Bulk Security Operations & Remediation'
object: Document Batch ACL
action: Execute Pilot & Bulk Fix
commandName: Batch Operations > Security
synonyms:
  - Lab 5 FileNet
  - OLD-001 NEW-001 control doc
  - Batch Operations Security
  - Pilot vs Control doc
  - Add Remove Replace ACL
---

# Lab 5: Bulk Security Remediation (Find & Fix)

**Goal:** Find documents missing Viewer access (`OLD-001`, `OLD-002`, `OLD-003`) using SearchSQL while keeping a compliant control document (`NEW-001`) untouched, fix `OLD-001` alone as a **1-document Pilot**, complete the remaining batch (`OLD-002`, `OLD-003`), and confirm live ICN BEFORE/AFTER access.

---

## Step 1: Stage Scenario & Query Target Gap Docs (`OLD-001..003`)

1. Stage 4 isolated `VendorInvoice` test files: **`OLD-001`**, **`OLD-002`**, **`OLD-003`** (explicitly missing Viewer grant — **BEFORE gap state**) plus **`NEW-001`** (retains standard Viewer access as untouched **Control**).
2. Capture BEFORE screenshots of every document's **`Security`** tab and document existing grants for rollback readiness.
3. Run SearchSQL in ACCE (`SQL View`) filtering strictly to the staged gap prefix (bracketed identifiers are valid FileNet SQL style):

```sql
SELECT [This], [Id], [DocumentTitle]
FROM [VendorInvoice]
WHERE [DocumentTitle] LIKE 'OLD-%'
```

![SearchSQL listing target OLD-001..003 gap documents cleanly](/images/ecm/lab05-searchsql-target-docs.webp)

---

## Step 2: Run 1-Document Pilot Batch (`OLD-001`)

1. Narrow the `WHERE` predicate (or select **`OLD-001` alone**) in the SearchSQL grid.
2. Choose **`Actions > Batch Operations > Security`** tab → **Add** → **Add User/Group Permission** → pick your **Viewer** user/group with **`View content <Default>`**, leaving existing admin grants intact, and run.

![ACCE Batch Operations Security tab adding Viewer grant cleanly](/images/ecm/lab05-batch-operations-security.webp)

3. Open **`OLD-001 > Security`** immediately to confirm the Viewer entry now shows `(Direct, Allow, View content <Default>)`:

![Pilot doc OLD-001 Security tab confirming added Direct Viewer ACL](/images/ecm/lab05-pilot-acl-after.webp)

---

## Step 3: Run Main Batch (`OLD-002`, `OLD-003`) & Verify Control (`NEW-001`)

1. Apply **Batch Operations > Security** to **`OLD-002`** and **`OLD-003`** identically. Inspect `OLD-002` / `OLD-003` ACLs to confirm identical Direct Viewer grants:

![Full-batch doc OLD-002 Security tab matching Pilot result](/images/ecm/lab05-full-batch-acl-after.webp)

2. Open **Control Doc `NEW-001 > Security`**: prove zero unintended ACL edits touched the control document:

![Untouched Control document NEW-001 proving zero collateral edits](/images/ecm/lab05-control-doc-unchanged.webp)

---

## Step 4: Live Viewer Verification Checklist (BEFORE vs. AFTER)

| Test Document | Viewer Access **BEFORE** Batch | Viewer Access **AFTER** Batch |
| :--- | :--- | :--- |
| **`OLD-001` (Pilot)** | Denied / Invisible in search | **Visible & Openable** |
| **`OLD-002` (Main Batch)** | Denied / Invisible in search | **Visible & Openable** |
| **`OLD-003` (Main Batch)** | Denied / Invisible in search | **Visible & Openable** |
| **`NEW-001` (Control)** | Visible *(original grant)* | **Visible *(unchanged ACL)*** |

Next, turn repetitive queries into one-click team tools in [Lab 6: Reusable ICN Search Templates →](#topic-296).

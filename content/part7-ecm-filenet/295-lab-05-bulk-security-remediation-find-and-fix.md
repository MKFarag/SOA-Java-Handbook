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
readingTime: 4 min read
shortDescription: >-
  Spec blueprint for safe bulk ACL repair: target OLD-001..003 vs. untouched NEW-001
  control, run 1-doc Pilot via Batch Operations > Security, complete batch, and verify live.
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
---

# Lab 5: Bulk Security Remediation (Find & Fix)

> [!NOTE]
> **Requirement Brief:** Locate misconfigured `VendorInvoice` files missing Viewer access (**`OLD-001`**, **`OLD-002`**, **`OLD-003`**) using SearchSQL, fix **`OLD-001` alone as a 1-doc Pilot** via **`Batch Operations > Security`**, apply the fix to the remaining batch while keeping **`NEW-001` untouched as Control**, and verify BEFORE/AFTER Viewer access in ICN.

---

## 1. Staged Test Matrix & Scope Query

| Document | Role in Lab | Viewer Access (`BEFORE`) | Action | Viewer Access (`AFTER`) |
| :--- | :--- | :---: | :--- | :---: |
| **`OLD-001`** | **Pilot Doc (Step 1)** | None *(Blocked)* | `Batch Security > Add` | `View content <Default>` *(Direct)* |
| **`OLD-002`** | **Main Batch (Step 2)** | None *(Blocked)* | `Batch Security > Add` | `View content <Default>` *(Direct)* |
| **`OLD-003`** | **Main Batch (Step 2)** | None *(Blocked)* | `Batch Security > Add` | `View content <Default>` *(Direct)* |
| **`NEW-001`** | **Untouched Control** | Has original grant | **Do not modify** | Original ACL **100% unchanged** |

```sql
-- Target query isolating only staged gap documents
SELECT [This], [Id], [DocumentTitle]
FROM [VendorInvoice]
WHERE [DocumentTitle] LIKE 'OLD-%'
```

---

## 2. Batch Security Configuration

- **Menu Path:** SearchSQL result row(s) → **`Actions > Batch Operations > Security` tab**
- **Mode:** **`Add`** → **`Add User/Group Permission`**
- **Principal:** Viewer test account / group • **Level:** **`View content <Default>`**
- **Rollback Plan:** Keep screenshot of `BEFORE` ACLs; inverse action is `Security > Remove` for the added Viewer principal by GUID list.

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Pilot, Main Batch &amp; Control Verification</summary>

1. Record `BEFORE` Security tab screenshots of all 4 files, then run the `WHERE [DocumentTitle] LIKE 'OLD-%'` SearchSQL query in ACCE.

![SearchSQL listing target OLD-001..003 gap documents cleanly](/images/ecm/lab05-searchsql-target-docs.webp)

2. **1-Doc Pilot:** Select **`OLD-001` ONLY** → **`Actions > Batch Operations > Security > Add`** → assign Viewer `View content <Default>` → Execute.

![ACCE Batch Operations Security tab adding Viewer grant cleanly](/images/ecm/lab05-batch-operations-security.webp)

3. Open **`OLD-001 > Security`** to confirm `(Direct, Allow, View content <Default>)` appeared cleanly.

![Pilot doc OLD-001 Security tab confirming added Direct Viewer ACL](/images/ecm/lab05-pilot-acl-after.webp)

4. **Main Batch:** Run the exact same Batch Security step on **`OLD-002`** and **`OLD-003`**, then inspect `OLD-002` and untouched Control **`NEW-001`**.

![Full-batch doc OLD-002 Security tab matching Pilot result](/images/ecm/lab05-full-batch-acl-after.webp)

![Untouched Control document NEW-001 proving zero collateral edits](/images/ecm/lab05-control-doc-unchanged.webp)

5. Sign into **ICN** as the Viewer user to verify `OLD-001..003` transitioned from inaccessible (`BEFORE`) to visible/openable (`AFTER`), while `NEW-001` remained visible throughout.

</details>

Next: [Lab 6: Reusable ICN Search Templates →](#topic-296)

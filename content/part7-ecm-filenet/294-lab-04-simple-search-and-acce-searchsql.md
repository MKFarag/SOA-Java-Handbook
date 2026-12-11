---
id: topic-294
slug: lab-04-simple-search-and-acce-searchsql
topicNumber: 294
title: 'Lab 4: Simple Search & ACCE SearchSQL'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 04
difficulty: Intermediate
readingTime: 6 min read
shortDescription: >-
  Spec sheet for Lab 4: 6-invoice test dataset, 5 ICN Simple Searches, all Q1–Q21 +
  Bonus SearchSQL rules (with OG broken vs Improved queries), and collapsible visual steps.
prerequisites:
  - 'Lab 3: Document-Level Security (Viewer vs. Editor)'
  - 'SearchSQL Syntax & Cheat Sheet'
object: SearchSQL & ICN Search
action: Run & Debug Queries
commandName: SQL View > Execute
synonyms:
  - Lab 4 FileNet
  - SearchSQL Q1 to Q21
  - FNRAC4004E missing This
  - Quoted DateTime error
  - WITH EXCLUDESUBCLASSES
---

# Lab 4: Simple Search & ACCE SearchSQL

> [!NOTE]
> **Requirement Brief:** Stage 6 `VendorInvoice` test documents in a dedicated folder (`/Finance Lab4 Search`), run 5 Simple Searches in ICN, then execute all 21 SearchSQL queries (`Q1–Q21` + Bonus polymorphic query) inside ACCE's **`SQL View`** tab.

---

## 1. Staged Test Dataset (`VendorInvoice` in `/Finance Lab4 Search`)

| # | `InvoiceNumber` | `VendorName` | `InvoiceStatus` | `InvoiceDate` | `DocumentReference` |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **001** | `INV-L4-001` | `NTI Demo Supplies` | `Pending` | `2026-11-10` | `FIN-L4-001` |
| **002** | `INV-L4-002` | `NTI Demo Supplies` | `Approved` | `2026-11-11` | `FIN-L4-002` |
| **003** | `INV-L4-003` | `Cairo Office Trading` | `Pending` | `2026-11-12` | `FIN-L4-003` |
| **004** | `INV-L4-004` | `Delta Supplies` | `Under Review` | `2026-11-13` | `FIN-L4-004` |
| **005** | `INV-L4-005` | `Cairo Office Trading` | `Rejected` | `2026-11-14` | `FIN-L4-005` |
| **006** | `INV-L4-006` | `Delta Supplies` | `Pending` | `2026-11-15` | `FIN-L4-006` |

> [!WARNING]
> **ICN Traps:** (1) `Search in:` resets to `Entire Repository` on every New Search — always scope to `/Finance Lab4 Search` (unscoped `Pending` leaks `5` rows instead of `3`). (2) **Click** rendered Choice List items instead of typing + pressing `Tab`, then reopen **Properties** to verify persistence.

---

## 2. ICN Simple View Searches (`5` Required Checks)

| Check | Criteria (`Search in: /Finance Lab4 Search`) | Expected Rows | Doc `#` |
| :---: | :--- | :---: | :--- |
| **6.1** | `InvoiceStatus Equals Rejected` | `1` | `005` |
| **6.2** | `InvoiceStatus Equals Pending` | `3` | `001, 003, 006` |
| **6.3** | `VendorName Starts With NTI` | `2` | `001, 002` |
| **6.4** | `VendorName Starts With Delta Supplies` **AND** `InvoiceStatus Equals Pending` | `1` | `006` |
| **6.5** | No filter (folder-scoped) | `6` | `001–006` |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — ICN Simple View Searches</summary>

1. Open **ICN → Search → New Search** → change `Search in` from `Entire Repository` to your target folder (`/Finance Lab4 Search`).
2. Add each filter from Section 2 (`Equals` / `Starts With`), click Choice List options directly, and verify row counts.

![ICN Simple Search tab scoped to folder and Invoice Status filter](/images/ecm/lab04-icn-simple-search.webp)

![ICN Simple View wildcard Starts With search returning 2 NTI rows](/images/ecm/lab04-icn-wildcard-search.webp)

</details>

---

## 3. SearchSQL Matrix (`Q1–Q21` + Bonus in ACCE `SQL View`)

The diagnostic pitfall queries (`OG`) appear first — click **`Improved`** in the code header to view the clean combined production query:

```sql
-- Q21 Final Combined Production Query (filters + folder scope + sort)
SELECT
    This,
    InvoiceNumber,
    VendorName,
    InvoiceStatus,
    InvoiceDate
FROM VendorInvoice
WHERE
    (InvoiceStatus = 'Pending' OR InvoiceStatus = 'Approved')
    AND InvoiceDate >= 2026-11-13T00:00:00.000
    AND This INFOLDER '/Finance Lab4 Search'
ORDER BY InvoiceDate ASC
```

<details data-type="og">
<summary>OG</summary>

```sql
-- Lab 4 Diagnostic Failures:
-- Failure 1 (FNRAC4004E): Omitting mandatory first column 'This'
SELECT InvoiceNumber, VendorName FROM VendorInvoice

-- Failure 2 (Bad DateType): Wrapping DateTime literal in single quotes or TIMESTAMP
SELECT This, InvoiceNumber FROM VendorInvoice
WHERE InvoiceDate >= '2026-11-13T00:00:00.000'

-- Failure 3 (Q19 First Attempt): Child property referenced with WITH EXCLUDESUBCLASSES
SELECT This, InvoiceNumber FROM FinanceDocument WITH EXCLUDESUBCLASSES
WHERE This INFOLDER '/Finance Lab4 Search'
```

Diagnostic failures from Lab 4: missing `This` triggers FNRAC4004E, quoted DateTimes fail type parsing, and `WITH EXCLUDESUBCLASSES` rejects child-only properties.

</details>

### Line-by-Line Breakdown

- `SELECT This, InvoiceNumber, ...`: Mandatory **first column `This`** prevents `FNRAC4004E` inside ACCE SQL View.
- `(InvoiceStatus = 'Pending' OR InvoiceStatus = 'Approved')`: Explicit parentheses protect `OR` groups from `AND` precedence bugs (`Q15`).
- `InvoiceDate >= 2026-11-13T00:00:00.000`: DateTime literals must be **unquoted** UTC ISO timestamps (`Q10`).
- `This INFOLDER '/Finance Lab4 Search'`: Exact Object Store path (verify via `SELECT This, FolderName, PathName FROM Folder` — never prepend desktop name).

### Complete Query Reference (`Q1–Q21` + Bonus)

| Query | Filter / Clause Pattern (`This INFOLDER '/Finance Lab4 Search'`) | Expected Result |
| :---: | :--- | :--- |
| **`Q1–Q2`** | `InvoiceNumber = 'INV-L4-002'` *(or `'003'`)* | `1` row (`002` / `003`) |
| **`Q3`** | `InvoiceStatus = 'Pending'` | `3` rows (`001, 003, 006`) |
| **`Q4 / Q11`** | `VendorName LIKE 'NTI Demo Supplies%'` / `'NTI%'` | `2` rows (`001, 002`) |
| **`Q5`** | `VendorName LIKE 'Delta Supplies%' AND InvoiceStatus = 'Pending'` | `1` row (`006`) |
| **`Q6–Q9`** | `VendorName = 'Cairo Office Trading'` (`2`) / `DocumentReference = 'FIN-L4-004'` (`1`) / `'Rejected'` (`1`) / `'Under Review'` (`1`) | `1–2` rows |
| **`Q10`** | `InvoiceDate >= 2026-11-13T00:00:00.000` *(unquoted UTC)* | `3` rows (`004, 005, 006`) |
| **`Q12`** | `InvoiceStatus <> 'Approved'` | `5` rows *(excludes `002`)* |
| **`Q13`** | `InvoiceStatus IN ('Pending', 'Under Review')` | `4` rows (`001, 003, 004, 006`) |
| **`Q14 / Q16 / Q17`** | Unfiltered `ORDER BY InvoiceDate ASC` (`Q14`), `InvoiceNumber ASC` (`Q16`), `DESC` (`Q17`) | `6` rows |
| **`Q15`** | `(InvoiceStatus = 'Rejected' OR InvoiceStatus = 'Under Review') AND This INFOLDER ...` | `2` rows (`004, 005`) |
| **`Q18`** | `WHERE DocumentTitle LIKE '...'` *(base property has no class prefix)* | `6` rows |
| **`Q19` (Error → Fix)** | `FROM FinanceDocument WITH EXCLUDESUBCLASSES`: remove `InvoiceNumber` → `SELECT This, DocumentTitle` | Error → **`0` rows** |
| **Bonus** | `SELECT This, InvoiceNumber FROM FinanceDocument WHERE ...` *(default includes children)* | `6` rows |
| **`Q20`** | `WHERE InvoiceNumber = 'INV-L4-999'` *(valid query, empty match)* | `0` rows |
| **`Q21`** | `InvoiceStatus = 'Pending' AND VendorName = 'Delta Supplies' ... ORDER BY InvoiceDate ASC` | `1` row (`006`) |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Executing Q1–Q21 in ACCE SQL View</summary>

1. In **ACCE → Object Store → Search → New Object Store Search**, click **`SQL View`** tab.

![ACCE Search designer switched to SQL View editor](/images/ecm/lab04-acce-sql-view.webp)

2. Execute **`Q1`**, **`Q10`** (unquoted DateTime), and **`Q15`** (parenthesized `OR`) and compare row counts against Section 3.

![Q1 exact match returning 1 VendorInvoice row](/images/ecm/lab04-searchsql-q1-result.webp)

![Q10 unquoted ISO DateTime range query returning 3 rows](/images/ecm/lab04-searchsql-q10-date.webp)

![Q15 parenthesized OR query returning Rejected and Under Review docs](/images/ecm/lab04-searchsql-q15-or-parens.webp)

3. Test **`Q19`** failure (`InvoiceNumber` on `FinanceDocument WITH EXCLUDESUBCLASSES`) then fix to `SELECT This, DocumentTitle` → confirm `"Query returned no object"`, then run **`Q21`** combined query.

![Q19 first attempt error when referencing child property with WITH EXCLUDESUBCLASSES](/images/ecm/lab04-searchsql-q19-error.webp)

![Q19 corrected valid superclass query returning 0 rows cleanly](/images/ecm/lab04-searchsql-q19-zero-rows.webp)

![Q21 final combined AND plus sort output in ACCE SQL View](/images/ecm/lab04-searchsql-q21-combined.webp)

</details>

Next: [Lab 5: Bulk Security Remediation (Find & Fix) →](#topic-295)

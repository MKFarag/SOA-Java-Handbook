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
readingTime: 7 min read
shortDescription: >-
  Stage 6 invoice test documents, run 5 ICN Simple Searches, execute all Q1–Q21
  SearchSQL queries in ACCE SQL View, and debug EXCLUDESUBCLASSES and DateTime errors.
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
  - INFOLDER Object Store path
---

# Lab 4: Simple Search & ACCE SearchSQL

**Goal:** Seed a controlled 6-invoice test dataset, run **5 Simple Searches** in IBM Content Navigator, then switch to **ACCE SQL View** to master all **21 SearchSQL patterns (`Q1`–`Q21` + Bonus)** — including real `FNRAC` errors and Choice List persistence pitfalls.

---

## Exercise 1: Stage 6 Sample Invoices (`VendorInvoice`)

Inside a clean test folder (for example `/Finance Lab4 Search`), upload 6 `VendorInvoice` PDFs with these test values so every expected row count below is deterministic:

| # | `InvoiceNumber` | `VendorName` | `InvoiceStatus` | `InvoiceDate` | `DocumentReference` |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **001** | `INV-L4-001` | `NTI Demo Supplies` | `Pending` | `2026-11-10` | `FIN-L4-001` |
| **002** | `INV-L4-002` | `NTI Demo Supplies` | `Approved` | `2026-11-11` | `FIN-L4-002` |
| **003** | `INV-L4-003` | `Cairo Office Trading` | `Pending` | `2026-11-12` | `FIN-L4-003` |
| **004** | `INV-L4-004` | `Delta Supplies` | `Under Review` | `2026-11-13` | `FIN-L4-004` |
| **005** | `INV-L4-005` | `Cairo Office Trading` | `Rejected` | `2026-11-14` | `FIN-L4-005` |
| **006** | `INV-L4-006` | `Delta Supplies` | `Pending` | `2026-11-15` | `FIN-L4-006` |

> [!WARNING]
> **Choice List Save Trap:** Clicking the rendered **`Invoice Status`** dropdown option persists reliably; typing text + pressing **`Tab`** can visually accept the label while failing to save to the DB. Always reopen **Properties** right after **Add**!

---

## Exercise 2: 5 ICN Simple View Searches

> [!IMPORTANT]
> **Always Reset `Search in:`** Every New Search in ICN defaults `Search in` to **`Entire Repository`** — an unscoped `Pending` search leaks Lab 2/Lab 3 test docs (`5` rows instead of `3`). Always pick your target folder first!

Run these 5 checks in **ICN → Search → New Search** (`Search in: /Finance Lab4 Search`):
1. **Exact Match:** `InvoiceStatus Equals Rejected` → **1 result** (`005`).
2. **Choice List Match:** `InvoiceStatus Equals Pending` → **3 results** (`001, 003, 006`).
3. **Wildcard (`Starts With`):** `VendorName Starts With 'NTI'` → **2 results** (`001, 002`).
4. **Compound `AND` (`Match all`):** `VendorName Starts With 'Delta Supplies'` + `InvoiceStatus Equals Pending` → **1 result** (`006`).
5. **Unfiltered Folder Listing:** No property filters, folder-scoped → **All 6 results**.

![ICN Simple Search tab scoped to folder and Invoice Status filter](/images/ecm/lab04-icn-simple-search.webp)

![ICN Simple View wildcard Starts With search returning 2 NTI rows](/images/ecm/lab04-icn-wildcard-search.webp)

---

## Exercise 3: Opening ACCE `SQL View`

Many ICN desktops hide or disable the raw SQL toggle widget. Use **ACCE → Object Store → Search → New Object Store Search → `SQL View` tab** to execute raw SearchSQL cleanly:

![ACCE Search designer switched to SQL View editor](/images/ecm/lab04-acce-sql-view.webp)

*(Tip: Run `SELECT This, FolderName, PathName FROM Folder` in SQL View anytime you need the true CPE Object Store path — remember CPE `PathName` has **no** ICN repository desktop prefix!)*

---

## Exercise 4: Complete SearchSQL Query Matrix (`Q1`–`Q21` + Bonus)

Click **`OG`** below to compare the clean combined production query against classic broken/pitfall attempts (`FNRAC4004E` missing `This`, quoted ISO dates, and `EXCLUDESUBCLASSES` mismatch):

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
<pre><code class="language-sql">-- Lab 4 Diagnostic Failures:
-- Failure 1 (FNRAC4004E): Omitting mandatory first column 'This'
SELECT InvoiceNumber, VendorName FROM VendorInvoice

-- Failure 2 (Bad DateType): Wrapping DateTime literal in single quotes or TIMESTAMP
SELECT This, InvoiceNumber FROM VendorInvoice
WHERE InvoiceDate &gt;= '2026-11-13T00:00:00.000'

-- Failure 3 (Q19 First Attempt): Child property referenced with WITH EXCLUDESUBCLASSES
SELECT This, InvoiceNumber FROM FinanceDocument WITH EXCLUDESUBCLASSES
WHERE This INFOLDER '/Finance Lab4 Search'</code></pre>
<p>Diagnostic failures from Lab 4: missing <code>This</code> triggers FNRAC4004E, quoted DateTimes fail type parsing, and <code>WITH EXCLUDESUBCLASSES</code> rejects child-only properties.</p>
</details>

### Line-by-Line Breakdown

- `SELECT This, InvoiceNumber, ...`: Mandatory **first column `This`** returns object links cleanly and prevents `FNRAC4004E`.
- `FROM VendorInvoice`: Targets subclass directly (or query `FROM FinanceDocument` without `WITH EXCLUDESUBCLASSES` to match child classes automatically).
- `(InvoiceStatus = 'Pending' OR InvoiceStatus = 'Approved')`: Explicit parentheses protect `OR` groups from `AND` precedence bugs (`Q15`).
- `InvoiceDate >= 2026-11-13T00:00:00.000`: Unquoted UTC ISO timestamp (`Q10` — queries `>= 13th` cleanly without next-day hacks).
- `This INFOLDER '/Finance Lab4 Search'`: Exact Object Store folder path without any desktop repository label.

### Quick Reference Across All `Q1`–`Q21` & Bonus Queries

| Query | SearchSQL Pattern (`WHERE ... AND This INFOLDER '/Finance Lab4 Search'`) | Expected Count |
| :--- | :--- | :---: |
| **`Q1–Q2`** | `InvoiceNumber = 'INV-L4-002'` *(or `'INV-L4-003'`)* | `1` (`002` / `003`) |
| **`Q3`** | `InvoiceStatus = 'Pending'` | `3` (`001, 003, 006`) |
| **`Q4 / Q11`** | `VendorName LIKE 'NTI Demo Supplies%'` *(or `'NTI%'`)* | `2` (`001, 002`) |
| **`Q5`** | `VendorName LIKE 'Delta Supplies%' AND InvoiceStatus = 'Pending'` | `1` (`006`) |
| **`Q6–Q9`** | `VendorName = 'Cairo Office Trading'` (`2`) / `DocumentReference = 'FIN-L4-004'` (`1`) / `= 'Rejected'` (`1`) / `= 'Under Review'` (`1`) | `1–2` |
| **`Q10`** | `InvoiceDate >= 2026-11-13T00:00:00.000` *(unquoted UTC ISO)* | `3` (`004, 005, 006`) |
| **`Q12`** | `InvoiceStatus <> 'Approved'` *(NOT EQUAL)* | `5` *(excludes `002`)* |
| **`Q13`** | `InvoiceStatus IN ('Pending', 'Under Review')` | `4` (`001, 003, 004, 006`) |
| **`Q14 / Q16 / Q17`** | Unfiltered `ORDER BY InvoiceDate ASC` (`Q14`), `ORDER BY InvoiceNumber ASC` (`Q16`), `DESC` (`Q17`) | `6` *(all rows)* |
| **`Q15`** | `(InvoiceStatus = 'Rejected' OR InvoiceStatus = 'Under Review') AND This INFOLDER ...` | `2` (`004, 005`) |
| **`Q18`** | `WHERE DocumentTitle LIKE 'Finance%'` *(base `Document` prop needs no class prefix)* | `6` |
| **`Q19` (Error → Fix)** | `FROM FinanceDocument WITH EXCLUDESUBCLASSES` fails if selecting `InvoiceNumber` → fix `SELECT This, DocumentTitle` | **Error → `0` rows** |
| **Bonus (Polymorphic)** | `SELECT This, InvoiceNumber FROM FinanceDocument WHERE This INFOLDER ...` *(no `EXCLUDESUBCLASSES`)* | `6` *(includes children)* |
| **`Q20`** | `WHERE InvoiceNumber = 'INV-L4-999'` *(valid query, empty result)* | `0` (`"Query returned no object"`) |
| **`Q21`** | `InvoiceStatus = 'Pending' AND VendorName = 'Delta Supplies' ... ORDER BY InvoiceDate ASC` | `1` (`006`) |

*(Duplicate check tip: check business keys using `GROUP BY InvoiceNumber HAVING COUNT(*) > 1`.)*

---

## Visual Verification Snapshots (`Q1`, `Q10`, `Q15`, `Q19`, `Q21`)

![Q1 exact match returning 1 VendorInvoice row](/images/ecm/lab04-searchsql-q1-result.webp)

![Q10 unquoted ISO DateTime range query returning 3 rows](/images/ecm/lab04-searchsql-q10-date.webp)

![Q15 parenthesized OR query returning Rejected and Under Review docs](/images/ecm/lab04-searchsql-q15-or-parens.webp)

![Q19 first attempt error when referencing child property with WITH EXCLUDESUBCLASSES](/images/ecm/lab04-searchsql-q19-error.webp)

![Q19 corrected valid superclass query returning 0 rows cleanly](/images/ecm/lab04-searchsql-q19-zero-rows.webp)

![Q21 final combined AND plus sort output in ACCE SQL View](/images/ecm/lab04-searchsql-q21-combined.webp)

Next, pair SearchSQL directly with bulk permission repair in [Lab 5: Bulk Security Remediation →](#topic-295).

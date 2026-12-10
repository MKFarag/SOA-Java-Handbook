---
id: topic-283
slug: searchsql-syntax-and-cheat-sheet
topicNumber: 283
title: SearchSQL Syntax & Cheat Sheet
part: 'Part 7: ECM & FileNet'
sectionNumber: 4
sectionTitle: 'Search, SearchSQL & Content Navigator'
versionBadge: FileNet P8 5.7
difficulty: Intermediate
readingTime: 5 min read
shortDescription: >-
  Write valid FileNet SearchSQL queries every time by avoiding FNRAC4004E errors,
  quoted DateTime traps, missing INFOLDER paths, and precedence bugs.
prerequisites:
  - 'FileNet Search Methods & Full-Text CBR'
object: SearchSQL Query
action: Execute SQL View
commandName: SELECT This ... FROM
synonyms:
  - SearchSQL
  - FNRAC4004E
  - INFOLDER
  - WITH EXCLUDESUBCLASSES
  - DateTime literal
---

# SearchSQL Syntax & Cheat Sheet

FileNet **SearchSQL** looks like standard ANSI SQL, but several FileNet-specific rules trip up developers every day. One extra quote around a timestamp or missing `This` in `SELECT` triggers an immediate engine error.

---

## Complete SearchSQL Query Example (Improved vs. Broken `OG`)

Click **`OG`** below to compare a clean, production-valid multi-condition query against three common broken query mistakes:

```sql
SELECT
    This,
    DocumentTitle,
    VendorName,
    InvoiceStatus,
    DateCreated
FROM VendorInvoice
WHERE
    (InvoiceStatus = 'Pending' OR InvoiceStatus = 'Escalated')
    AND DateCreated >= 2026-11-01T00:00:00.000
    AND This INFOLDER '/Finance/Payable'
ORDER BY DateCreated DESC
```

<details data-type="og">
<summary>OG</summary>
<pre><code class="language-sql">-- Classic beginner mistakes that throw FileNet errors or return wrong rows:
SELECT
    DocumentTitle,           -- ERROR FNRAC4004E: 'This' missing as first column!
    VendorName
FROM FinanceDocument
WHERE
    InvoiceStatus = 'Pending' OR InvoiceStatus = 'Escalated'
    AND DateCreated &gt;= '2026-11-01T00:00:00Z'   -- ERROR: DateTime cannot be quoted!
    AND This INFOLDER '/Enterprise Repo/Finance/Payable' -- WRONG: contains ICN repo prefix!</code></pre>
<p>Original mistakes contrasted: omits mandatory <code>This</code> first column, drops grouping parentheses around <code>OR</code>, quotes an ISO DateTime string, and prepends an ICN desktop display name to <code>INFOLDER</code>.</p>
</details>

### Line-by-Line Breakdown

- `This,`: Mandatory **first** item in `SELECT` inside ACCE SQL View (omitting it throws `FNRAC4004E` when ACCE attempts to render object rows).
- `FROM VendorInvoice`: Uses the exact **Symbolic Name** of the Document Class (`VendorInvoice`), never its UI Display Name (`Vendor Invoice`). Includes subclasses by default unless `WITH EXCLUDESUBCLASSES` is added.
- `(InvoiceStatus = 'Pending' OR InvoiceStatus = 'Escalated')`: SQL evaluates `AND` before `OR` — wrapping `OR` conditions in explicit parentheses avoids leaking wrong rows.
- `DateCreated >= 2026-11-01T00:00:00.000`: FileNet `DateTime` literals are **unquoted UTC ISO-8601** timestamps (never wrap them in `'...'` single quotes or `TIMESTAMP '...'`).
- `This INFOLDER '/Finance/Payable'`: Matches documents directly inside the folder path inside the Object Store (or use `INFSUBFOLDER` / `INSUBFOLDER` when supported for recursive subtrees — note Object Store root starts at `/`, with zero ICN repository prefix).

---

## Essential SearchSQL Reference Rules

| Rule / Construct | Valid Syntax | Common Mistake to Avoid |
| :--- | :--- | :--- |
| **First `SELECT` column** | `SELECT This, DocumentTitle ...` | Selecting only `DocumentTitle` without `This` (`FNRAC4004E`) |
| **DateTime literal** | `DateCreated >= 2026-11-13T00:00:00.000` | `'2026-11-13T00:00:00Z'` or `DATE('2026-11-13')` |
| **Boolean literal** | `IsMajorVersion = TRUE` | `= 1` or `'true'` |
| **Wildcard `LIKE`** | `DocumentTitle LIKE '%Invoice%'` | `%` inside `=` without `LIKE` |
| **Folder filter** | `This INFOLDER '/Finance/Incoming'` | Including desktop repo prefix (`/Repo/Finance/...`) |
| **Null check** | `ClosureDate IS NULL` | `ClosureDate = NULL` |
| **Stop child inheritance** | `FROM FinanceDocument WITH EXCLUDESUBCLASSES` | Trying to `SELECT` a child-only property while using `WITH EXCLUDESUBCLASSES` |
| **Exact ID match** | `Id = {GUID-HERE}` | Quotes around `{GUID}` when raw braced object literal is required |

> [!WARNING]
> **Silent Zero Results vs. Broken Syntax:** Never treat an empty result (`"Query returned no object"`) the same as a syntax error (`FNRAC4004E` or class/property validation failure). Verify class Symbolic Names, inherited vs child-only properties, and UTC time zone offsets before assuming a document is missing.

Practice 20+ real query patterns and intentional error diagnostics hands-on in [Lab 4: Simple Search & ACCE SearchSQL →](#topic-294). Next, see how end users reuse saved templates in [ICN Search Templates & Multi-Class Search →](#topic-284).

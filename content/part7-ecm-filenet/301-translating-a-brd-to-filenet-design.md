---
id: topic-301
slug: translating-a-brd-to-filenet-design
topicNumber: 301
title: Translating a BRD to FileNet Design
part: 'Part 7: ECM & FileNet'
sectionNumber: 7
sectionTitle: 'Enterprise Case Studies: Banking BRDs'
sectionDescription: >-
  Translate two real banking Business Requirements Documents (Finance Accounts
  Payable v1.8 and Credit Admin TRN00001) into FileNet classes, taxonomies, Java
  auto-filing handlers, and QA sign-off plans.
versionBadge: Enterprise BRD
difficulty: Intermediate
readingTime: 6 min read
shortDescription: >-
  Break down Finance Payable BRD v1.8 into FileNet classes, the 7 exact indexing
  fields (including Xerox tracking), DP0001/DP0002 lookups, BR001–BR003, and 3 Reports.
prerequisites:
  - 'Lab 10: Closure Date Calculation & Property Protection'
object: Business Requirements Doc
action: Design Architecture
commandName: BRD Architecture Blueprint
synonyms:
  - Finance Payable BRD
  - StaffNo Number vs String conflict
  - Xerox Box Location
  - Xerox Reference Number
  - BR001 default 9999
  - BR003 cover page rule
---

# Translating a BRD to FileNet Design

In enterprise projects, stakeholders hand you a **Business Requirements Document (BRD)** written by Banking Operations rather than ACCE instructions. Your job as a FileNet architect is to translate every business table into **Object Store schema, folders, Choice Lists, Security Matrices, Event Actions, and Reports** — while catching conflicting specs before coding!

![Finance Accounts Payable Static and Dynamic Folder Taxonomy](/images/ecm/diagram-brd-payable-taxonomy.svg)

---

## 1. Folder Taxonomy: Static Predefined Root + Dynamic Tail

**Finance Payable Archiving BRD (v1.8)** splits storage into two clean levels (12 folder tiers total):
1. **Static Predefined Folders (`1–4`, created once by Admin):**
   `/Enterprise Archiving System/Bank Departments/Finance/Payable`
2. **Dynamic Auto-Created Folders (`5–12`, created by `Creation Event` Java handler):**
   `/<YYYY>/<MM>/<DD>/<StaffNo>/<TransactionType>/` *(where `TransactionType` leaf is `ACH-Transfer`, `Cheques`, `e. Finance`, or `Others`)*

> [!TIP]
> Derive `YYYY`, `MM`, and `DD` from **`Transaction Date`** (`DateTime` in business timezone, e.g. `Africa/Cairo`), **never** from system `DateCreated` — backdated batches scanned days later must still file cleanly under the actual transaction date!

---

## 2. Exact 7 Indexing Properties & 4 Lookups (`BRD p.9 & p.19`)

| # | Field (`Display Name`) | Symbolic Name | Type | Req? | Lookup / Business Rule |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **1** | `Department` | `Department` | `String` | Yes | Lookup: **`DP0001`** (`Branches`), **`DP0002`** (`Finance`) |
| **2** | `Document Type` | `DocumentType` | `String` | Yes | Lookup: **`Payable`** |
| **3** | `Transaction Date` | `TransactionDate` | `DateTime` | Yes | Single source of truth for `/YYYY/MM/DD/` path |
| **4** | `Staff No` | `StaffNo` | **`String`** *(resolved!)* | `BR001` | Identifies batch executor (`BR002`); empty defaults to **`"9999"`** (`BR001`) |
| **5** | `Transaction Type` | `TransactionType` | `String` | Yes | Lookup: `ACH-Transfer`, `Cheques`, `e. Finance`, `Others` (`BR003` cover sheet wins) |
| **6** | `Xerox Box Location` | `XeroxBoxLocation` | `String` | Yes | Physical archive box tracking location |
| **7** | `Xerox Reference Number` | `XeroxReferenceNumber` | `String` | Yes | Physical scanner/Xerox tracking ID *(alongside `Branches` lookup `ZZ0001001`–`ZZ0001032`)* |

---

## 3. Critical Spec Conflicts Caught During Analysis

Real BRDs almost always contain minor table inconsistencies — catching them during design prevents costly schema migrations:

1. **`StaffNo` Data Type Conflict (`p.9` vs `p.14/p.15`):** Page 9 Indexing lists `Staff No` as **`Number`**, whereas Reports Search Criteria (`p.14–15`) specify **`Text`** and `BR001` requires `"9999"` / badge IDs (`00412`). **Decision:** Model `StaffNo` as **`String`**!
2. **Required vs. Default Rule (`p.9` vs `BR001`):** Page 9 marks `Staff No` Required (`written on envelope`), yet `BR001` states missing `StaffNo` becomes `"9999"`. **Decision:** Keep `StaffNo` optional on the Entry Template and let your Event Action fill `"9999"` cleanly before building the path.
3. **Typography Cleanup (`p.7` vs `p.19`):** Page 7 writes `"ACI-Transfer"` where Page 19's authoritative lookup table writes **`"ACH-Transfer"`** — align code and Choice List strictly to `ACH-Transfer`.

---

## 4. Security, 3 Reports, Retention & Out-of-Scope Boundaries

- **Folder & Document Security Matrices (`p.8, p.10`):** Administrators hold governance rights across all 12 folder nodes (`Full Control`, `Modify Properties`, `Add to Folder`, `View Properties`, `Move Folder`); Document ACLs separate operational rights (`Create`, `Check Out/Check In`, `View`, `Edit`, `Move`, `Copy`, `Delete`, `Version Control`, `Search`, `Download/Export`).
- **3 Required Audit & Operational Reports (`p.14–16`):**
  1. **Accounts Payable Summary Report:** Aggregates archived transaction counts by `Transaction Type`, `Staff No`, and `Transaction Date`.
  2. **Accounts Payable Detailed Report:** Returns per-document `Document Type`, `Transaction Date`, `Staff No`, `Transaction Type`, `Xerox Box Location`, and `Xerox Reference Number` (with `Export` and `Save Query` support per Report `BR002`).
  3. **Finance Documents Log Report (`Audit`):** Logs every `CIF Number`, `Document Type`, `Document Name`, `Document Version`, `Action` (`Delete`/`Amend`/`Move`/`View`/`Download`), `User ID/Name`, `Change Date`, and `Change Time`.
- **No BPM Maker/Checker (`p.17`):** Out of RFP scope — ingestion uses either direct **Check-Out / Check-In upload** or the **Xerox batch processing stream** (no checker queue).
- **No Dashboard UI (`p.17`):** Custom dashboard UI is out of scope — alerts run via an event-subscribed **SMTP Email Bot** (with optional mobile notification triggers).
- **Retention (`p.11`):** **Indefinite** — no automated purge job.

Ready to build and compile every artifact step-by-step? Proceed to [BRD Project: Finance Payable End-to-End Lab →](#topic-302).

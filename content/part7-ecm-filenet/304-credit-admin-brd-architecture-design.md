---
id: topic-304
slug: credit-admin-brd-architecture-design
topicNumber: 304
title: 'Credit Admin BRD: Multi-Business-Line FileNet Design'
part: 'Part 7: ECM & FileNet'
sectionNumber: 7
sectionTitle: 'Enterprise Case Studies: Banking BRDs'
versionBadge: Enterprise BRD
difficulty: Intermediate
readingTime: 8 min read
shortDescription: >-
  Architect the Credit Admin BRD (TRN00001) across 6 Business Lines, 49 Document
  Types, 5 Lookups, differing Indexing vs. Search rules, and 7 real BRD spec catches.
prerequisites:
  - 'BRD Project: Finance Payable End-to-End Lab'
object: Multi-Line Credit BRD
action: Design Architecture
commandName: Credit Admin Blueprint
synonyms:
  - Credit Admin BRD
  - TRN00001
  - Investigation Large SME BBL Mortgage Remedial Retail
  - Secured facilities vs Secured
  - Parent = Year bug
  - CreditAdminDocument subclasses
---

# Credit Admin BRD: Multi-Business-Line FileNet Design

Unlike single-department specifications (like Finance Payable), the **Credit Admin Digital Archiving BRD (`Request No. TRN00001`, v1.0)** governs **6 distinct banking business lines**, **49 Document Types**, **5 lookup tables**, and **6 different folder depths** inside one unified FileNet repository.

![Credit Admin 6-Business-Line Static & Dynamic Folder Taxonomy](/images/ecm/diagram-brd-credit-admin-taxonomy.svg)

---

## 1. Taxonomy: 14 Static Folders + 6 Dynamic Paths

All six business lines share a **4-level Predefined Static Root** created once by administrators (`#1–4`):
`/Enterprise Archiving System/Bank Departments/Risk & Remedial/Credit Control & Administration`

Under that root sit **10 additional Predefined Static folders** (`6` Business Line roots + `4` Secured/Unsecured facility folders), followed by business-line-specific **Auto-Created dynamic branches** driven by metadata indexing:

| # | Business Line | Predefined Static Root *(under `Credit Control & Administration`)* | Dynamic Path Created by Java `Creation Event` | Date Source | Doc Types |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **1** | **Investigation** | `/Investigation` | `/<CRN>/<Y+YYYY>/<InvestigationType>/<DocumentType>` | `Investigate Date` | `8` |
| **2** | **Large & SME** | `/Large and SME` | `/<Y+YYYY>/<CIF>/<DocumentType>` | `Booking Date` | `18` |
| **3** | **BBL** | `/BBL/Secured` & `/BBL/Unsecured` | `/<Y+YYYY>/<CIF>/<DocumentType>` | `Booking Date` | `5` |
| **4** | **Mortgage** | `/Mortgage` | `/<CIF>/<DocumentType>` *(No Year folder!)* | *None* | `6` |
| **5** | **Remedial** | `/Remedial` | `/<CIF>/<DocumentType>` *(No Year folder!)* | *None* | `7` |
| **6** | **Retail** | `/Retail/Secured facilities` & `/Retail/Unsecured facilities` | `/<Y+YYYY>/<ProductType>/<CIF>/<DocumentType>` | `Booking Date` | `5` |

*(Total Predefined Static Folders = `4` shared root + `10` line/facility folders = **`14` static folders**; Total Controlled Leaf Document Types = `8 + 18 + 5 + 6 + 7 + 5` = **`49` Document Types**.)*

---

## 2. Recommended FileNet Class Hierarchy (`Class Specifications = N/A` Catch)

On Page 19, the BRD leaves **`Class Specifications: N/A`**. Do **not** dump all 49 document types onto one flat Document Class — that would force clerks in Mortgage *(needs `Client ID number`, no Date)* to stare at Investigation (`CRN`) and Retail (`Product Type`) fields!

Instead, model **one parent class + 6 concrete leaf subclasses**:

- **Parent Class:** **`CreditAdminDocument`** *(inherits base `Document`, holds shared `CIF` & `DocumentType`)*
  - **`CreditInvestigationDoc`**: adds mandatory `CRN`, `InvestigationType`, `InvestigateDate`; `CIF` & `ClientNameCR` optional
  - **`CreditLargeSMEDoc`**: adds mandatory `BookingDate`, optional `ClientName`
  - **`CreditBBLDoc`**: adds mandatory `BookingDate`, `Security`
  - **`CreditMortgageDoc`**: adds mandatory `ClientIDNumber`, optional `ClientName` *(no Date)*
  - **`CreditRemedialDoc`**: adds optional `ClientName` *(no Date)*
  - **`CreditRetailDoc`**: adds mandatory `BookingDate`, `Security`, `ProductType`

> [!TIP]
> Having one parent **`CreditAdminDocument`** lets you run one unified cross-line audit/search query (`FROM CreditAdminDocument`), subscribe **one single Event Action** with `Include subclasses = Checked`, and still give each line clean forms and scoped `DocumentType` Choice Lists!

---

## 3. Indexing vs. Search Criteria Matrix (`BRD p.21–29`)

Notice how **required at upload** does **not** always mean **required on Search** (and check Mortgage's key inversion!):

| Business Line | Mandatory at Upload (`Indexing`) | Optional at Upload | Mandatory on Search Template | All Other Search Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **1. Investigation** | `CRN`, `Document Type`, `Investigation Type`, `Investigate Date` | `CIF`, `Client name from commercial Register` | **`CRN`** only | `CIF`, `ClientNameCR`, `DocumentType`, `InvestigationType`, `InvestigateDate` optional |
| **2. Large & SME** | `CIF`, `Booking Date`, `Document Type` | `Client Name` | **`CIF`** only | `ClientName`, `BookingDate`, `DocumentType` optional |
| **3. BBL** | `CIF`, `Booking Date`, `Security`, `Document Type` | *(none)* | **`CIF`** only | `BookingDate`, `Security`, `DocumentType` optional |
| **4. Mortgage** | `CIF`, **`Client ID number`**, `Document Type` | `Client Name` | **`Client ID number`** *(NOT `CIF`!)* | `CIF` drops to **Optional** on Search! |
| **5. Remedial** | `CIF`, `Document Type` | `Client Name` | **`CIF`** only | `ClientName`, `DocumentType` optional |
| **6. Retail** | `CIF`, `Booking Date`, `Security`, `Document Type`, `Product Type` | *(none)* | **`CIF`** only | `BookingDate`, `Security`, `DocumentType`, `ProductType` optional |

---

## 4. Complete 5 Lookups & 49 Document Types (`BRD p.34–36`)

1. **`Business Line Type` (6):** `Investigation`, `Large and SME`, `BBL`, `Mortgage`, `Remedial`, `Retail`
2. **`Investigation Type` (3):** `New`, `Semi-Annual`, `Annual`
3. **`Secure Type` (2):** `Secured`, `Unsecured`
4. **`Product Type` (3):** `Credit Card`, `Personal`, `Auto`
5. **`Document Types` (49 Exact Leaf Names):**

| Business Line | Exact Document Type Names in BRD Appendix |
| :--- | :--- |
| **Investigation (8)** | `Prospect client authorization`, `commercial Register`, `Investigation report`, `Other Documents`, `Aggregate Customer Position report from CBE`, `I-Score Report`, `Protest &Bankruptcy Report`, `Suppliers Report` |
| **Large & SME (18)** | `Application form`, `Activation form`, `Approval`, `Emails & correspondence`, `Legal Documents`, `Facility Contract`, `Guarantees`, `Checks`, `Insurance policy & CGC`, `Line letter + undertaking`, `PN`, `Investigation report`, `Spread sheet , financial statements`, `Call reports`, `Financial Model`, `Mobaha contracts`, `Fully secured Documents`, `Pledge form` |
| **BBL (5)** | `Approvals`, `Booking documents`, `Insurance`, `I. Score and ACP`, `Company documents` |
| **Mortgage (6)** | `Operation`, `Contract`, `Documents`, `Checks`, `Copy of serial checks number`, `Investigation` |
| **Remedial (7)** | `Approval`, `Contract`, `Checks and Bonds`, `Insurance`, `Mortgage& Commercial`, `CGC Documents`, `Documents` |
| **Retail (5)** | `Approval`, `NID`, `Declaration`, `Agreement`, `Application` |

---

## 5. Seven Real BRD Spec Conflicts Caught During Design

1. **CRITICAL — Investigation Spec Table Bug (`p.12–13`) vs. Diagram (`p.6`):** The specifications table accidentally lists `Parent Name = Year` for every Investigation Document Type (`I-5..I-12`, `I-14..I-21`, `I-23..I-30`). **Follow Diagram 1 (`p.6`):** file document types directly beneath **`InvestigationType`** (`.../<CRN>/<Y+YYYY>/<New|Semi-Annual|Annual>/<DocType>`), otherwise every type collapses out of its review cycle folder!
2. **`Secured`/`Unsecured` Folder Mismatch (`p.8` vs `p.11` vs `p.36`):** Lookup `Secure Type` stores `Secured` and `Unsecured`. `BBL` uses `Secured` / `Unsecured` verbatim, whereas `Retail` appends **`facilities`** (`Secured facilities` / `Unsecured facilities`). Map `security + " facilities"` in Java for Retail!
3. **Spelling & Punctuation Drift Across Pages:**
   - `Murabha contracts` (`p.7`, `p.15`) vs. `Mobaha contracts` (`p.35`)
   - `Semi Annual` (`p.6`, `p.13`) vs. `Semi-Annual` (`p.35` lookup)
   - `Emeils & correspondence` typo (`p.7`) vs. `Emails & correspondence` (`p.14, p.34`)
   *(Decision: standardize Choice Lists cleanly and keep Event Action routing reading the exact stored Choice List strings so folder names never diverge.)*
4. **Year Folder Prefix (`Y` + Year):** Diagrams (`p.6–8, 11`) write **`Y2019`**, **`Y2020`**, **`Y2021`**, **`Y2022`** (confirm with bank ops whether production keeps `Y2024` or numeric `2024`).
5. **Duplicate Rule Numbering (`p.20`):** Folder Security Matrix labels both rows `BR001` (`Admin allocates all privileges` vs `Credit Admin team sole group access`), followed directly by `BR003`.
6. **Mortgage Search Mandatory Key Shift (`p.22` vs `p.28`):** `CIF` is mandatory when indexing Mortgage files, yet **Optional** in Mortgage Search Criteria where **`Client ID number`** becomes mandatory.
7. **`Class Specifications = N/A` (`p.19`):** Solved with `CreditAdminDocument` + 6 subclasses above.

---

## 6. Security, Reports, Retention & Go-Live Scope

- **Exclusive Team Access (`p.20, 24, 29, 31`):** Only **Credit Admin** group members navigate, search, view, or download Credit Admin folders, docs, and templates; **System Admin** manages folder privileges (`Full Control`, `Modify Properties`, `Add to Folder`, `View Properties`, `Move Folder`). Document capabilities span all 11 standard actions (`Create`, `Check Out/Check In`, `View`, `Edit`, `Move`, `Copy`, `Delete`, `Version Control`, `Search`, `Approve/Reject`, `Download/Export`).
- **Indefinite Retention (`p.25`):** Retained indefinitely — manual disposition only by a predefined admin role.
- **2 Reports (`p.30–31`):** **Credit Admin Report** *(Business Line, Indexed Params, Version(s), Archive Date/Time)* & **Log Report** *(Audit history: `Delete`, `Amend`, `Move`, `View`, `Download`, Business Line, Version(s), User ID, Username, Action Date/Time)* — with **CSV/Excel Export + Save Queries** and sorting by Issuance date, document type, CIF, or SN. *(Lifecycle Reports = `N/A`.)*
- **No BPM Maker/Checker & No Dashboard UI (`p.32–33`):** Out of RFP scope — ingest directly via **Check-Out / Check-In** OR **Xerox batch processing stream**, alert via event-driven **SMTP Email Bot**, and train users across all 7 topics *(including reviewing and confirming/rejecting Xerox-scanned docs before production publish)*.

Ready to build every Choice List, class, static folder, and compiled multi-line handler? Continue to [BRD Project: Credit Admin End-to-End Lab →](#topic-305).

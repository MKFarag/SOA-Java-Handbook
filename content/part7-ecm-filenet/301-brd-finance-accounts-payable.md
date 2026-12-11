---
id: topic-301
slug: brd-finance-accounts-payable
topicNumber: 301
title: 'BRD 1: Finance Accounts Payable (v1.8)'
part: 'Part 7: ECM & FileNet'
sectionNumber: 7
sectionTitle: 'Enterprise Case Studies: Banking BRDs'
sectionDescription: >-
  Complete Spec Blueprints for Finance Accounts Payable (v1.8) and Credit Admin
  (TRN00001) — Property Templates, Class Hierarchies, Choice Lists, Security, Search
  Templates, Reports, Event Code, and collapsible step guides.
versionBadge: Enterprise BRD
difficulty: Intermediate
readingTime: 7 min read
shortDescription: >-
  Complete FileNet implementation blueprint for Finance Accounts Payable BRD v1.8:
  7 indexing templates, PayableDocument, 4 Choice Lists, auto-filing handler, and 3 Reports.
prerequisites:
  - 'Lab 10: Closure Date Calculation & Property Protection'
object: Finance Payable Blueprint
action: Architect & Build
commandName: PayableDocument & AutoFiling
synonyms:
  - Finance Payable BRD
  - PayableDocument
  - PayableAutoFilingHandler
  - XeroxBoxLocation
  - XeroxReferenceNumber
  - DP0001 DP0002
  - BR001 default 9999
---

# BRD 1: Finance Accounts Payable (v1.8)

> [!NOTE]
> **Requirement Brief:** Digitally archive Finance Accounts Payable batches into a 4-level predefined static tree + dynamic `/YYYY/MM/DD/<StaffNo>/<TransactionType>` subfolders derived from **`TransactionDate`**. Enforce 7 metadata fields (including Xerox tracking), default blank `StaffNo` to **`"9999"` (`BR001`)**, follow cover-page transaction type on mixed batches (`BR003`), enable Audit Logs + 3 exportable reports, and omit BPM Maker/Checker & custom Dashboard UI.  
> *Shared-lab tip: Add your prefix (e.g. `S05_`) before Display and Symbolic names.*

---

## 1. Property Templates (7)

| # | Symbolic Name | Display Name | Data Type | Required | Rule / Data Source |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **1** | `Department` | Department | `String` | **`*`** | Lookup: `CL_Department` (`DP0001`, `DP0002`) |
| **2** | `DocumentType` | Document Type | `String` | **`*`** | Lookup: `CL_DocType` (`Payable`) |
| **3** | `TransactionDate` | Transaction Date | `Date Time` | **`*`** | **Single source of truth** for `/YYYY/MM/DD/` path |
| **4** | `StaffNo` | Staff No | **`String`** *(BR conflict fix)* | Optional at UI → **`*`** via Java | `BR001`: empty value defaults to **`"9999"`** |
| **5** | `TransactionType` | Transaction Type | `String` | **`*`** | Lookup: `CL_TransactionType` (`BR003` cover-sheet wins) |
| **6** | `XeroxBoxLocation` | Xerox Box Location | `String` | **`*`** | Physical archive box tracking ID |
| **7** | `XeroxReferenceNumber` | Xerox Reference Number | `String` | **`*`** | Physical Xerox scanner batch tracking number |

*(Note: Appendix p.19 also lists a 32-branch lookup `ZZ0001001`–`ZZ0001032`; attach `BranchCode` if multi-branch reporting is enabled.)*

---

## 2. Document Class: `PayableDocument` *(Parent = `Document`)*

| Property | Required | Choice List | Notes |
| :--- | :---: | :--- | :--- |
| `Department` | **`*`** | `CL_Department` | Default `DP0002` (`Finance`) in ICN Entry Template |
| `DocumentType` | **`*`** | `CL_DocType` | Fixed `Payable` |
| `TransactionDate` | **`*`** | — | Drives Java date segmentation in business timezone |
| `StaffNo` | — *(filled by Java)* | — | Must be `String` (BRD p.9 says `Number`, p.14–15 Search says `Text`) |
| `TransactionType` | **`*`** | `CL_TransactionType` | Standardize `ACH-Transfer` (p.7 had `ACI-Transfer` typo) |
| `XeroxBoxLocation` | **`*`** | — | Direct text entry |
| `XeroxReferenceNumber` | **`*`** | — | Direct text entry |

---

## 3. Choice Lists (4 — BRD Appendix p.19)

```choicelist
# CL_Department (Stored Code | Label)
DP0001 (Branches)
DP0002 (Finance)
```

```choicelist
# CL_DocType
Payable
```

```choicelist
# CL_TransactionType (4)
ACH-Transfer
Cheques
e. Finance
Others
```

```choicelist
# CL_Branches (32 total: ZZ0001001 .. ZZ0001032)
ZZ0001001 - Branch 01
ZZ0001002 - Branch 02
ZZ0001003 - Branch 03
ZZ0001004 - Branch 04
ZZ0001005 - Branch 05
ZZ0001006 - Branch 06
ZZ0001007 - Branch 07
ZZ0001008 - Branch 08
ZZ0001009 - Branch 09
ZZ0001010 - Branch 10
ZZ0001032 - Branch 32
```

<details data-type="steps">
<summary>Step-by-Step Guide — Schema, Choice Lists &amp; Entry Template Setup in ACCE &amp; ICN</summary>

1. In **ACCE → Data Design > Choice Lists**, create `CL_Department` (use stored values `DP0001`, `DP0002`), `CL_DocType` (`Payable`), `CL_TransactionType` (exact 4 strings), and `CL_Branches`.
2. Create all **7 Property Templates** (`TransactionDate` = `Date Time` with space; model `StaffNo` as **`String`**).
3. Create **`PayableDocument`** under `Document`, attach all 7 properties, mark all required (`*`) **except `StaffNo`** so `BR001` fallback works seamlessly.
4. In **ICN Administration → Entry Templates**, create an Entry Template for `PayableDocument` defaulting `Department = DP0002` and `DocumentType = Payable`.

</details>

---

## 4. Folder Taxonomy (`4` Static + `5` Dynamic Tiers)

![Finance Accounts Payable Static and Dynamic Folder Taxonomy](/images/ecm/diagram-brd-payable-taxonomy.svg)

| Tier | Folder Level | Creation Mode | Rule / Source |
| :---: | :--- | :--- | :--- |
| **1–4** | `/Enterprise Archiving System/Bank Departments/Finance/Payable` | **Predefined Static** | Created once by System Admin |
| **5–7** | `/<YYYY>/<MM>/<DD>` | **Auto Creation** (`Java`) | Derived strictly from `TransactionDate` (local timezone) |
| **8** | `/<StaffNo>` | **Auto Creation** (`Java`) | Batch executor ID (`"9999"` if empty per `BR001`) |
| **9** | `/<TransactionType>` | **Auto Creation** (`Java`) | `ACH-Transfer`, `Cheques`, `e. Finance`, or `Others` (`BR003`) |

<details data-type="steps">
<summary>Step-by-Step Guide — Pre-Creating Static Root &amp; Folder Security in ACCE</summary>

1. In **ACCE → Browse → Root Folder**, create `/Enterprise Archiving System` → `Bank Departments` → `Finance` → `Payable`.
2. Verify Admin governance rights (`Full Control`, `Modify Properties`, `Add to Folder`, `View Properties`, `Move Folder`) across the static tree per Folder Security Matrix (`p.8`).

</details>

---

## 5. Security, Retention, Reports & Scope (`p.8–17`)

| Area | BRD Specification | FileNet Mapping |
| :--- | :--- | :--- |
| **Folder & Document Security** | Admin assigns role privileges; 11 doc rights (`Create`, `Check Out/In`, `View`, `Edit`, `Move`, `Copy`, `Delete`, `Versions`, `Search`, `Approve/Reject`, `Download`) | Role-based groups on `PayableDocument` Default Instance Security |
| **Retention Plan** | Indefinite retention (no auto-purge) | No scheduled disposition; manual disposition role only |
| **Reports (3)** | 1. **AP Summary Report** (`TransactionType`, `StaffNo`, `TransactionDate`, `Total Count`)<br>2. **AP Detailed Report** (`DocType`, `TransactionDate`, `StaffNo`, `TxType`, `XeroxBoxLocation`, `XeroxReferenceNumber`)<br>3. **Finance Documents Log Report** (`CIF`, `DocType`, `DocName`, `Version`, `Action`, `UserID/Name`, `Date/Time`) | Saved Search Templates with CSV/PDF Export + `Audit Definitions` (`Create`, `Update`, `View`, `Move`, `Delete`) on `PayableDocument` |
| **Workflow & Notifications** | **No BPM Maker/Checker** (`Check-Out/In` or **Xerox batch stream** only); **No Dashboard UI** (Email Bot + optional SMS hook) | Direct ingestion + async Event Subscriptions + SMTP Bot alerts |

---

## 6. Event Action & Code (`PayableAutoFilingHandler.java`)

- **Subscription:** Target Class = **`PayableDocument`** • Event = **`Creation Event` ONLY** • Mode = **Asynchronous** *(unchecked `Run synchronously`)*

The prototype pattern (`OG`) appears first — click **`Improved`** in the code header to view the compiled `PayableAutoFilingHandler.java` solution:

```java
package com.enterprise.filenet.events;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;

import com.filenet.api.constants.AutoUniqueName;
import com.filenet.api.constants.DefineSecurityParentage;
import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.core.Folder;
import com.filenet.api.core.ObjectStore;
import com.filenet.api.engine.EventActionHandler;
import com.filenet.api.events.ObjectChangeEvent;
import com.filenet.api.exception.EngineRuntimeException;
import com.filenet.api.exception.ExceptionCode;
import com.filenet.api.property.Properties;
import com.filenet.api.util.Id;

public class PayableAutoFilingHandler implements EventActionHandler {
    private static final String ROOT_PATH = "/Enterprise Archiving System/Bank Departments/Finance/Payable";

    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        ObjectStore os = event.getObjectStore();
        Document doc = Factory.Document.fetchInstance(os, event.get_SourceObjectId(), null);
        Properties props = doc.getProperties();

        Date txDate = props.getDateTimeValue("TransactionDate");
        String txType = props.getStringValue("TransactionType");
        if (txDate == null || txType == null || txType.trim().isEmpty()) return;

        String staffNo = props.getStringValue("StaffNo");
        if (staffNo == null || staffNo.trim().isEmpty()) {
            staffNo = "9999"; // BR001 default
            props.putValue("StaffNo", staffNo);
            doc.save(RefreshMode.NO_REFRESH);
        }

        LocalDate d = txDate.toInstant().atZone(ZoneId.of("Africa/Cairo")).toLocalDate();
        Folder target = ensureFolderPath(
            os, ROOT_PATH,
            String.format("%04d", d.getYear()),
            String.format("%02d", d.getMonthValue()),
            String.format("%02d", d.getDayOfMonth()),
            staffNo.trim(),
            txType.trim()
        );

        target.file(doc, AutoUniqueName.AUTO_UNIQUE, props.getStringValue("DocumentTitle"),
            DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE).save(RefreshMode.NO_REFRESH);
    }

    private Folder ensureFolderPath(ObjectStore os, String basePath, String... segments) {
        Folder current = Factory.Folder.fetchInstance(os, basePath, null);
        String path = basePath;
        for (String seg : segments) {
            path += "/" + seg;
            try {
                current = Factory.Folder.fetchInstance(os, path, null);
            } catch (EngineRuntimeException ex) {
                if (ex.getExceptionCode() != ExceptionCode.E_OBJECT_NOT_FOUND) throw ex;
                current = current.createSubFolder(seg);
                current.save(RefreshMode.REFRESH);
            }
        }
        return current;
    }
}
```

<details data-type="og">
<summary>OG</summary>

```java
// Common brittle prototype pattern before BRD production hardening:
// 1. Assumes target folder already exists (throws E_OBJECT_NOT_FOUND on a new day!)
// 2. Ignores BR001 blank StaffNo fallback ("9999")
Folder dayFolder = Factory.Folder.fetchInstance(
    os,
    "/Enterprise Archiving System/Bank Departments/Finance/Payable/" + rawDateStr,
    null
);
dayFolder.file(doc, AutoUniqueName.DO_NOT_AUTO_UNIQUE, title,
    DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE).save(RefreshMode.REFRESH);
```

Prototypes often hardcode flat folder fetches and `DO_NOT_AUTO_UNIQUE`, failing whenever a new date subfolder does not exist yet or two files share a title.

</details>

### Line-by-Line Breakdown

- `txDate.toInstant().atZone(ZoneId.of("Africa/Cairo")).toLocalDate()`: Derives `YYYY/MM/DD` cleanly in business local date so late-night transactions stay on the right day.
- `if (staffNo == null || staffNo.trim().isEmpty())`: Applies **`BR001`** automatically by defaulting missing `StaffNo` to `"9999"`.
- `ensureFolderPath(...)`: Walks `/YYYY/MM/DD/<StaffNo>/<TransactionType>`, fetching existing folders and creating missing ones only on `E_OBJECT_NOT_FOUND`.
- `AutoUniqueName.AUTO_UNIQUE`: Prevents duplicate containment name collisions when multiple Payables share the same title.

<details data-type="steps">
<summary>Step-by-Step Guide — Compiling, Deploying Handler &amp; Configuring Auditing</summary>

1. Compile `PayableAutoFilingHandler.java` against `Jace.jar`, export ONLY the `.class` hierarchy to `PayableAutoFilingHandler.jar`.
2. In **ACCE → Event Actions → New**, set Type = **`Class`** (`com.enterprise.filenet.events.PayableAutoFilingHandler`) and load the JAR via **Configure Code Module**.
3. Open **`PayableDocument > Subscriptions > New`**: subscribe strictly to **`Creation Event` ONLY** (Async).
4. Open **`PayableDocument > Audit Definitions`** and enable Create, Update, View, Move, and Delete events to feed the Log Report.

</details>

---

## 7. Spec Conflicts Caught & 8-Case QA Acceptance Matrix

- **3 BRD Catches Solved:** (1) `StaffNo` listed as `Number` on p.9 vs `Text` on p.14–15 Search + literal `"9999"` (`BR001`) → modeled as **`String`**; (2) kept `StaffNo` optional on UI form so Java enforces `BR001`; (3) normalized `ACI-Transfer` typo (p.7) to `ACH-Transfer` (p.19 lookup).

| Test | Scenario | Expected Verified Result | Pass? |
| :---: | :--- | :--- | :---: |
| **TC-01** | Submit with blank `XeroxBoxLocation` or `TransactionDate` | ICN blocks submission immediately (`Required *`) | [ ] |
| **TC-02** | Upload with `StaffNo = "10452"`, `TransactionDate = 2026-11-13` | Async Event files into `.../Payable/2026/11/13/10452/<TxType>/` | [ ] |
| **TC-03** | Upload with **`StaffNo` empty** (`BR001`) | Java stamps `StaffNo = "9999"` and files into `.../9999/<TxType>/` | [ ] |
| **TC-04** | Multi-type scan with `Cheques` cover page (`BR003`) | Classified & filed under `.../Cheques/` | [ ] |
| **TC-05** | Query `PayableDocument` in ACCE SQL View with `INFOLDER` | Returns docs with `This` first + Xerox fields populated | [ ] |
| **TC-06** | Run Accounts Payable Detailed Search & Export | Displays `DocType`, `TransactionDate`, `StaffNo`, `TxType`, `XeroxBoxLocation`, `XeroxReferenceNumber` | [ ] |
| **TC-07** | Inspect Audit Log History | Logs user principal, action, timestamp, and doc version | [ ] |
| **TC-08** | Confirm Out-of-Scope Boundaries | Indefinite retention; NO BPM Maker/Checker or custom Dashboard UI | [ ] |

Next: [BRD 2: Credit Admin (TRN00001) →](#topic-302)

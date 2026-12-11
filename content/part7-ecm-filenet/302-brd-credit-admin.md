---
id: topic-302
slug: brd-credit-admin
topicNumber: 302
title: 'BRD 2: Credit Admin (TRN00001)'
part: 'Part 7: ECM & FileNet'
sectionNumber: 7
sectionTitle: 'Enterprise Case Studies: Banking BRDs'
versionBadge: Enterprise BRD
difficulty: Intermediate
readingTime: 9 min read
shortDescription: >-
  Complete Spec Blueprint for Credit Admin BRD (TRN00001): 11 Property Templates,
  CreditAdmin + 6 Subclasses, 9 Choice Lists (49 Doc Types), 14 Static Folders, 6 Search
  Templates, exclusive security, and compiled CreditAdminAutoFilingHandler.java.
prerequisites:
  - 'BRD 1: Finance Accounts Payable (v1.8)'
  - 'EventActionHandler Java Anatomy'
object: Credit Admin Blueprint
action: Architect & Build
commandName: CreditAdmin & 6 Subclasses
synonyms:
  - Credit Admin BRD
  - TRN00001
  - CreditAdminAutoFilingHandler
  - Investigation LargeSME BBL Mortgage Remedial Retail
  - ClientIDNumber Mortgage search
  - Include subclasses Checked
---

# BRD 2: Credit Admin (`TRN00001`)

> [!NOTE]
> **Requirement Brief:** Digitally archive Credit Control & Administration files across **6 banking business lines**, **49 Document Types**, **5 lookup tables**, and **6 dynamic folder structures** under one shared static root. Enforce exclusive `CreditAdminGroup` access (`BR001–BR003`), indefinite retention, **6 Search Templates** (note Mortgage searches require **`ClientIDNumber`**, not `CIF`), **2 exportable reports**, no Maker/Checker BPM, and Xerox batch ingestion + SMTP notifications.  
> *Shared-lab tip: Add your prefix (e.g. `S05_`) before Display, Symbolic, and Choice List names.*

---

## 1. Property Templates (11)

| # | Symbolic Name | Display Name | Data Type | Required In | Used In |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | `CIF` | CIF | `String` | `*` All Subclasses **except** `Investigation` | All `6` |
| **2** | `DocumentType` | Document Type | `String` | `*` All (`6` per-line Choice Lists) | All `6` |
| **3** | `ClientName` | Client Name | `String` | — *(Optional)* | `LargeSME`, `Mortgage`, `Remedial` |
| **4** | `BookingDate` | Booking Date | `Date Time` | `*` All | `LargeSME`, `BBL`, `Retail` |
| **5** | `Security` | Security | `String` | `*` All | `BBL`, `Retail` |
| **6** | `CRN` | Commercial Register No. | `String` | `*` | `Investigation` |
| **7** | `ClientNameCR` | Client Name from CR | `String` | — *(Optional)* | `Investigation` |
| **8** | `InvestigationType` | Investigation Type | `String` | `*` | `Investigation` |
| **9** | `InvestigateDate` | Investigate Date | `Date Time` | `*` | `Investigation` |
| **10** | `ClientIDNumber` | Client ID Number | `String` | `*` | `Mortgage` |
| **11** | `ProductType` | Product Type | `String` | `*` | `Retail` |

---

## 2. Parent Document Class: `CreditAdmin` *(Parent = `Document`)*

> [!TIP]
> The BRD leaves `Class Specifications = N/A` (p.19). Never dump all 11 fields onto one flat class — model **`CreditAdmin`** as the shared parent holding `CIF` + `DocumentType`, then create **6 clean subclasses** so every line sees only its own required metadata and Choice List.

| Property | Required on Parent (`CreditAdmin`) | Choice List on Parent |
| :--- | :---: | :--- |
| `CIF` | — *(marked `*` on child subclasses except `Investigation`)* | — |
| `DocumentType` | `*` | — *(each subclass overrides with its own DocType Choice List)* |

---

## 3. Subclasses (`6` — Parent = `CreditAdmin`)

### 3.1 `CreditInvestigationDoc` *(Investigation)*

| Property | Required | Choice List |
| :--- | :---: | :--- |
| `CIF (inherited)` | — | — |
| `DocumentType (inherited)` | `*` | `CL_DocType_Investigation` |
| `CRN` | `*` | — |
| `ClientNameCR` | — | — |
| `InvestigationType` | `*` | `CL_InvestigationType` |
| `InvestigateDate` | `*` | — |

### 3.2 `CreditLargeSMEDoc` *(Large & SME)*

| Property | Required | Choice List |
| :--- | :---: | :--- |
| `CIF (inherited)` | `*` | — |
| `DocumentType (inherited)` | `*` | `CL_DocType_LargeSME` |
| `ClientName` | — | — |
| `BookingDate` | `*` | — |

### 3.3 `CreditBBLDoc` *(BBL)*

| Property | Required | Choice List |
| :--- | :---: | :--- |
| `CIF (inherited)` | `*` | — |
| `DocumentType (inherited)` | `*` | `CL_DocType_BBL` |
| `BookingDate` | `*` | — |
| `Security` | `*` | `CL_SecureType` |

### 3.4 `CreditMortgageDoc` *(Mortgage)*

| Property | Required | Choice List |
| :--- | :---: | :--- |
| `CIF (inherited)` | `*` *(Optional in Search!)* | — |
| `DocumentType (inherited)` | `*` | `CL_DocType_Mortgage` |
| `ClientName` | — | — |
| `ClientIDNumber` | `*` | — |

### 3.5 `CreditRemedialDoc` *(Remedial)*

| Property | Required | Choice List |
| :--- | :---: | :--- |
| `CIF (inherited)` | `*` | — |
| `DocumentType (inherited)` | `*` | `CL_DocType_Remedial` |
| `ClientName` | — | — |

### 3.6 `CreditRetailDoc` *(Retail)*

| Property | Required | Choice List |
| :--- | :---: | :--- |
| `CIF (inherited)` | `*` | — |
| `DocumentType (inherited)` | `*` | `CL_DocType_Retail` |
| `BookingDate` | `*` | — |
| `Security` | `*` | `CL_SecureType` |
| `ProductType` | `*` | `CL_ProductType` |

---

## 4. Choice Lists (9 — BRD Appendix p.34–36)

### Shared Lookups (`3`)

```choicelist
# CL_InvestigationType (3)
New
Semi-Annual
Annual
```

```choicelist
# CL_SecureType (2)
Secured
Unsecured
```

```choicelist
# CL_ProductType (3)
Credit Card
Personal
Auto
```

### Business-Line Document Types (`6` Lists = `49` Items Total)

```choicelist
# CL_DocType_Investigation (8)
Prospect client authorization
commercial Register
Investigation report
Other Documents
Aggregate Customer Position report from CBE
I-Score Report
Protest &Bankruptcy Report
Suppliers Report
```

```choicelist
# CL_DocType_LargeSME (18)
Application form
Activation form
Approval
Emails & correspondence
Legal Documents
Facility Contract
Guarantees
Checks
Insurance policy & CGC
Line letter + undertaking
PN
Investigation report
Spread sheet , financial statements
Call reports
Financial Model
Mobaha contracts
Fully secured Documents
Pledge form
```

```choicelist
# CL_DocType_BBL (5)
Approvals
Booking documents
Insurance
I. Score and ACP
Company documents
```

```choicelist
# CL_DocType_Mortgage (6)
Operation
Contract
Documents
Checks
Copy of serial checks number
Investigation
```

```choicelist
# CL_DocType_Remedial (7)
Approval
Contract
Checks and Bonds
Insurance
Mortgage& Commercial
CGC Documents
Documents
```

```choicelist
# CL_DocType_Retail (5)
Approval
NID
Declaration
Agreement
Application
```

<details data-type="steps">
<summary>Step-by-Step Guide — Creating Choice Lists, Parent Class &amp; 6 Subclasses in ACCE</summary>

1. Under **Data Design > Choice Lists**, create all **9 Choice Lists** above (`String`).
2. Under **Data Design > Property Templates**, create all **11 templates** from Section 1 (`BookingDate` & `InvestigateDate` use **`Date Time`** with space).
3. Create **`CreditAdmin`** under `Document` attaching `CIF` (optional at parent level) + `DocumentType` (`Required`), then create the **6 subclasses** under `CreditAdmin`.
4. On each subclass's **Property Definitions**: mark inherited `CIF` as **`Required`** (`Vendor`/5 lines except `Investigation`), attach subclass-specific fields per Section 3 tables, and assign each subclass's `DocumentType` Choice List via **`DocumentType > More > Assign choice list`**.

</details>

---

## 5. Folder Taxonomy (`14` Static + `6` Dynamic Paths)

![Credit Admin 6-Business-Line Static & Dynamic Folder Taxonomy](/images/ecm/diagram-brd-credit-admin-taxonomy.svg)

**Shared Static Root (`1–4`):** `/Enterprise Archiving System/Bank Departments/Risk & Remedial/Credit Control & Administration`

| # | Business Line | Predefined Static Root *(under `Credit Control & Administration`)* | Dynamic Path Created by Java `Creation Event` | Date Field |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Investigation** | `/Investigation` | `/<CRN>/<Y+YYYY>/<InvestigationType>/<DocumentType>` | `InvestigateDate` |
| **2** | **Large & SME** | `/Large and SME` | `/<Y+YYYY>/<CIF>/<DocumentType>` | `BookingDate` |
| **3** | **BBL** | `/BBL/Secured`, `/BBL/Unsecured` | `/<Y+YYYY>/<CIF>/<DocumentType>` | `BookingDate` |
| **4** | **Mortgage** | `/Mortgage` | `/<CIF>/<DocumentType>` *(No Year folder)* | *None* |
| **5** | **Remedial** | `/Remedial` | `/<CIF>/<DocumentType>` *(No Year folder)* | *None* |
| **6** | **Retail** | `/Retail/Secured facilities`, `/Retail/Unsecured facilities` | `/<Y+YYYY>/<ProductType>/<CIF>/<DocumentType>` | `BookingDate` |

<details data-type="steps">
<summary>Step-by-Step Guide — Pre-Creating All 14 Static Folders &amp; Exclusive Security</summary>

1. In **ACCE → Browse → Root Folder**, create `/Enterprise Archiving System` → `Bank Departments` → `Risk & Remedial` → `Credit Control & Administration`.
2. Beneath `Credit Control & Administration`, create the `10` static business-line/facility containers: `Investigation`, `Large and SME`, `BBL` (`Secured`, `Unsecured`), `Mortgage`, `Remedial`, and `Retail` (`Secured facilities`, `Unsecured facilities`).
3. Lock Permissions across folders, `CreditAdmin` Default Instance Security, and Search Templates exclusively to **`CreditAdminGroup`** + **System Administrators**.

</details>

---

## 6. Security, Search Templates & Reporting Spec (`p.20–33`)

| Deliverable | Target Rule / Specification | Watch-Out |
| :--- | :--- | :--- |
| **Exclusive Security (`BR001–BR003`)** | Only **`CreditAdminGroup`** can navigate, search, view, or download; Admin holds `Full Control`, `Modify Properties`, `Add to Folder`, `View Properties`, `Move Folder` | Apply exclusively to folders, doc classes & search templates |
| **Retention Plan** | **Indefinite** (no auto-purge; manual disposition role only) | — |
| **6 ICN Search Templates** | **Investigation:** `CRN` (`*`)<br>**Mortgage:** **`ClientIDNumber` (`*`)** *(NOT `CIF`!)*<br>**Large & SME, BBL, Remedial, Retail:** `CIF` (`*`) | Enable **CSV/Excel Export**, **Save Queries**, and **Sorting** (`Issuance date`, `DocumentType`, `CIF`, `SN`) |
| **2 Reports + Audit** | 1. **Credit Admin Report** *(Business Line, Indexed Params, Version(s), Archive Date/Time)*<br>2. **Log Report** *(Audit: `Delete`, `Amend`, `Move`, `View`, `Download`, User ID/Name, Date/Time)* | Enable `Audit Definitions` on `CreditAdmin` (cascades to subclasses); Lifecycle report = `N/A` |
| **Workflow, Bot & Training** | **No BPM Maker/Checker** (direct Check-Out/In OR **Xerox batch stream**); **No Dashboard UI** (SMTP Email Bot); 7 training topics *(incl. reviewing Xerox docs pre-publish)* | — |

---

## 7. Event Action & Code (`CreditAdminAutoFilingHandler.java`)

- **Subscription Target:** Parent class **`CreditAdmin`** • Event: **`Creation Event` ONLY** • **`Include subclasses = CHECKED`** • Mode: **Asynchronous** *(1 Subscription covers all 6 business lines!)*

The starter prototype (`OG`) appears first — click **`Improved`** in the code header to view the compiler-verified handler supporting all 6 business lines, explicit `Retail` `" facilities"` folder mapping, and dynamic subfolder creation:

```java
package com.enterprise.filenet.events;

import java.time.ZoneId;
import java.util.Arrays;
import java.util.Date;
import java.util.List;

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

public class CreditAdminAutoFilingHandler implements EventActionHandler {
    private static final String BASE_PATH =
        "/Enterprise Archiving System/Bank Departments/Risk & Remedial/Credit Control & Administration";
    private static final ZoneId BANK_ZONE = ZoneId.of("Africa/Cairo");

    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        ObjectStore os = event.getObjectStore();
        Document doc = Factory.Document.fetchInstance(os, event.get_SourceObjectId(), null);
        List<String> segments = resolveSegments(doc.getClassName(), doc.getProperties());
        if (segments == null) return;

        Folder target = ensureFolderPath(os, BASE_PATH, segments);
        target.file(doc, AutoUniqueName.AUTO_UNIQUE, doc.getProperties().getStringValue("DocumentTitle"),
            DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE).save(RefreshMode.NO_REFRESH);
    }

    private List<String> resolveSegments(String className, Properties props) {
        String docType = str(props, "DocumentType");
        if (docType == null) return null;

        switch (className) {
            case "CreditInvestigationDoc": {
                String crn = str(props, "CRN");
                String year = yearTag(props.getDateTimeValue("InvestigateDate"));
                String invType = str(props, "InvestigationType");
                return hasAll(crn, year, invType)
                    ? Arrays.asList("Investigation", crn, year, invType, docType) : null;
            }
            case "CreditLargeSMEDoc": {
                String year = yearTag(props.getDateTimeValue("BookingDate"));
                String cif = str(props, "CIF");
                return hasAll(year, cif)
                    ? Arrays.asList("Large and SME", year, cif, docType) : null;
            }
            case "CreditBBLDoc": {
                String security = str(props, "Security");
                String year = yearTag(props.getDateTimeValue("BookingDate"));
                String cif = str(props, "CIF");
                return hasAll(security, year, cif)
                    ? Arrays.asList("BBL", security, year, cif, docType) : null;
            }
            case "CreditMortgageDoc": {
                String cif = str(props, "CIF");
                return cif != null ? Arrays.asList("Mortgage", cif, docType) : null;
            }
            case "CreditRemedialDoc": {
                String cif = str(props, "CIF");
                return cif != null ? Arrays.asList("Remedial", cif, docType) : null;
            }
            case "CreditRetailDoc": {
                String security = str(props, "Security");
                String year = yearTag(props.getDateTimeValue("BookingDate"));
                String product = str(props, "ProductType");
                String cif = str(props, "CIF");
                if (!hasAll(security, year, product, cif)) return null;
                String facilityFolder = security + " facilities";
                return Arrays.asList("Retail", facilityFolder, year, product, cif, docType);
            }
            default:
                return null;
        }
    }

    private String str(Properties props, String name) {
        String val = props.getStringValue(name);
        return (val == null || val.trim().isEmpty()) ? null : val.trim();
    }

    private String yearTag(Date date) {
        if (date == null) return null;
        return "Y" + date.toInstant().atZone(BANK_ZONE).getYear();
    }

    private boolean hasAll(String... values) {
        for (String v : values) {
            if (v == null) return false;
        }
        return true;
    }

    private Folder ensureFolderPath(ObjectStore os, String basePath, List<String> segments) {
        Folder current = Factory.Folder.fetchInstance(os, basePath, null);
        String running = basePath;
        for (String seg : segments) {
            running += "/" + seg;
            try {
                current = Factory.Folder.fetchInstance(os, running, null);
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
// Starter prototype (OG): single-line hardcode breaks on BBL/Retail/Mortgage and missing subfolders
String year = "Y2024";
String cif = doc.getProperties().getStringValue("CIF");
String docType = doc.getProperties().getStringValue("DocumentType");
Folder target = Factory.Folder.fetchInstance(
    os,
    "/Enterprise Archiving System/Bank Departments/Risk & Remedial/Credit Control & Administration/Large and SME/"
        + year + "/" + cif + "/" + docType,
    null
);
target.file(doc, AutoUniqueName.DO_NOT_AUTO_UNIQUE, doc.getProperties().getStringValue("DocumentTitle"),
    DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE).save(RefreshMode.REFRESH);
```

Compiled multi-line handler (`CreditAdminAutoFilingHandler`) replaces the hardcoded prototype, routes all 6 subclasses dynamically, maps Retail `Secured`/`Unsecured` to `<Security> facilities`, creates missing folders on `E_OBJECT_NOT_FOUND`, and files with `AUTO_UNIQUE`.

</details>

### Line-by-Line Breakdown

- `resolveSegments(doc.getClassName(), doc.getProperties())`: Dispatches dynamically on each of the 6 subclass symbolic names so 1 handler serves the entire Credit Admin domain.
- `case "CreditInvestigationDoc"`: Enforces Diagram 1 order (`Investigation/<CRN>/Y+YYYY/<InvestigationType>/<DocumentType>`), fixing the `Parent = Year` typo on p.12–13.
- `case "CreditRetailDoc"`: Maps `Secured`/`Unsecured` to **`<Security> facilities`** (`Secured facilities` / `Unsecured facilities`) before Year, `ProductType`, `CIF`, and `DocumentType`.
- `ensureFolderPath(...)`: Walks each folder segment safely, creating missing folders strictly on `ExceptionCode.E_OBJECT_NOT_FOUND`.

<details data-type="steps">
<summary>Step-by-Step Guide — Compiling, Subscribing with Include Subclasses &amp; Enabling Audit</summary>

1. Compile `CreditAdminAutoFilingHandler.java` against `Jace.jar` (ensure your `switch` symbolic names match your lab's class names if prefixed!) and export ONLY the class package to `CreditAdminHandler.jar`.
2. In **ACCE → Event Actions → New**, set Type = **`Class`** and load `CreditAdminHandler.jar`.
3. Open parent **`CreditAdmin > Subscriptions > New`**: pick **`Creation Event` ONLY**, check **`Include subclasses`**, and leave Async.
4. Enable **Audit Definitions** on `CreditAdmin` (`Create`, `Update`, `View`, `Move`, `Delete`) and build the 6 ICN Search Templates + CSV exportable reports.

</details>

---

## 8. Seven BRD Spec Catches & 10-Case QA Matrix

1. **Investigation `Parent = Year` bug (`p.12–13` vs `p.6`):** Specs table mistakenly puts `Parent = Year` on Doc Types — follow Diagram 1 (`Parent = InvestigationType`).
2. **`Secured`/`Unsecured` Folder Naming Drift:** Lookup = `Secured`/`Unsecured` (`BBL` matches directly), whereas `Retail` folders use **`Secured facilities` / `Unsecured facilities`**.
3. **Spelling & Punctuation Drift:** `Murabha` (`p.7, p.15`) vs `Mobaha` (`p.35`), `Semi Annual` (`p.6, p.13`) vs `Semi-Annual` (`p.35`), `Emeils` typo (`p.7`) vs `Emails` (`p.34`).
4. **`Y` + YYYY Folder Format:** Confirm with bank ops whether production keeps `Y2024` prefix or numeric `2024`.
5. **Duplicate `BR001` Numbering (`p.20`):** Folder Security Matrix labels two consecutive rules `BR001`.
6. **Mortgage Search Mandatory Shift (`p.22` vs `p.28`):** `CIF` is `*` on upload, **Optional** on Search where **`ClientIDNumber`** is `*`.
7. **`Class Specifications = N/A` (`p.19`):** Resolved via `CreditAdmin` parent + 6 subclasses.

| Test | Scenario Tested | Expected Verified Outcome | Pass? |
| :---: | :--- | :--- | :---: |
| **TC-01** | Upload `Investigation` (`CRN=CR-101`, `InvestigateDate=2024-06-15`, `Annual`, `I-Score Report`) | Files under `.../Investigation/CR-101/Y2024/Annual/I-Score Report` | [ ] |
| **TC-02** | Upload `Large & SME` (`BookingDate=2024-05-01`, `CIF=CIF-500`, `Approval`) | Files under `.../Large and SME/Y2024/CIF-500/Approval` | [ ] |
| **TC-03** | Upload `BBL` (`Unsecured`, `BookingDate=2024-03-10`, `CIF=CIF-200`, `Insurance`) | Files under `.../BBL/Unsecured/Y2024/CIF-200/Insurance` | [ ] |
| **TC-04** | Upload `Mortgage` (`CIF=CIF-900`, `ClientIDNumber=29001...`, `Contract`) | Files under `.../Mortgage/CIF-900/Contract` *(no Year folder!)* | [ ] |
| **TC-05** | Upload `Remedial` (`CIF=CIF-800`, `Checks and Bonds`) | Files under `.../Remedial/CIF-800/Checks and Bonds` *(no Year folder!)* | [ ] |
| **TC-06** | Upload `Retail` (`Secured`, `BookingDate=2024-09-16`, `Auto`, `CIF=CIF-300`, `NID`) | Maps `Secured` → `.../Retail/Secured facilities/Y2024/Auto/CIF-300/NID` | [ ] |
| **TC-07** | Open **Mortgage Search** leaving `CIF` blank and `ClientIDNumber` filled | **Succeeds**; blank `ClientIDNumber` blocks | [ ] |
| **TC-08** | Sign in as non-`CreditAdminGroup` user | Blocked from folders, searches & documents (`BR001`) | [ ] |
| **TC-09** | Export Search / Audit Log Report after View + Edit | CSV/Excel downloads cleanly with Action, User, Version, Date/Time | [ ] |
| **TC-10** | Confirm Ingestion & Scope Boundaries | Direct Check-Out/In or Xerox batch works; NO BPM Maker/Checker or Dashboard | [ ] |

Next: [ECM & FileNet Cheat Sheet & Labs Map →](#topic-303)

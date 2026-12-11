---
id: topic-305
slug: brd-credit-admin-end-to-end-lab
topicNumber: 305
title: 'BRD Project: Credit Admin End-to-End Lab'
part: 'Part 7: ECM & FileNet'
sectionNumber: 7
sectionTitle: 'Enterprise Case Studies: Banking BRDs'
versionBadge: Enterprise BRD
difficulty: Intermediate
readingTime: 8 min read
shortDescription: >-
  Build the complete Credit Admin BRD (TRN00001) solution in FileNet: 9 Choice Lists,
  CreditAdminDocument + 6 subclasses, 14 static folders, compiled CreditAdminAutoFilingHandler.java,
  6 Search Templates, and a 10-case QA matrix.
prerequisites:
  - 'Credit Admin BRD: Multi-Business-Line FileNet Design'
  - 'EventActionHandler Java Anatomy'
object: Multi-Line Credit Solution
action: Build & QA End-to-End
commandName: CreditAdminAutoFilingHandler
synonyms:
  - CreditAdminAutoFilingHandler
  - CreditAdminDocument
  - CreditInvestigationDoc CreditRetailDoc
  - Include subclasses Checked
  - Credit Admin QA matrix
---

# BRD Project: Credit Admin End-to-End Lab

**Goal:** Implement the complete **Credit Admin Digital Archiving (`TRN00001`)** solution end-to-end in FileNet — 9 Choice Lists covering 49 Document Types, parent **`CreditAdminDocument`** + 6 specialized subclasses, 14 predefined static folders locked to `CreditAdminGroup`, a single compiled **`CreditAdminAutoFilingHandler.java`** handling all 6 business lines, 6 Search Templates, Audit Reporting, and a 10-case QA sign-off suite.

---

## Step 1: Create 9 Choice Lists & `CreditAdminDocument` Hierarchy

1. Under **Data Design > Choice Lists**, create:
   - **3 Shared Lookups:**
     - `InvestigationTypeChoices`: `New`, `Semi-Annual`, `Annual`
     - `SecureTypeChoices`: `Secured`, `Unsecured`
     - `ProductTypeChoices`: `Credit Card`, `Personal`, `Auto`
   - **6 Scoped Document Type Lookups** (one per Business Line using the exact leaf values listed in [Architecture Design →](#topic-304)):
     - `InvestigationDocTypeChoices` (`8` items), `LargeSMEDocTypeChoices` (`18` items), `BBLDocTypeChoices` (`5` items), `MortgageDocTypeChoices` (`6` items), `RemedialDocTypeChoices` (`7` items), `RetailDocTypeChoices` (`5` items).
2. Create Property Templates (`CRN`, `CIF`, `ClientNameCR`, `ClientName`, `ClientIDNumber`, `InvestigateDate` [Date Time], `BookingDate` [Date Time], `InvestigationType`, `Security`, `ProductType`, and generic `DocumentType`).
3. Create parent class **`CreditAdminDocument`** under `Document` *(attach `CIF` + `DocumentType`)*, then create its **6 subclasses** attaching exact required fields and overriding `DocumentType > More > Assign choice list` cleanly per subclass:
   - **`CreditInvestigationDoc`** (`CRN*`, `InvestigationType*`, `InvestigateDate*`, `DocumentType*` → `InvestigationDocTypeChoices`; `CIF` optional)
   - **`CreditLargeSMEDoc`** (`CIF*`, `BookingDate*`, `DocumentType*` → `LargeSMEDocTypeChoices`; `ClientName` optional)
   - **`CreditBBLDoc`** (`CIF*`, `BookingDate*`, `Security*`, `DocumentType*` → `BBLDocTypeChoices`)
   - **`CreditMortgageDoc`** (`CIF*`, `ClientIDNumber*`, `DocumentType*` → `MortgageDocTypeChoices`; `ClientName` optional; *no Date*)
   - **`CreditRemedialDoc`** (`CIF*`, `DocumentType*` → `RemedialDocTypeChoices`; `ClientName` optional; *no Date*)
   - **`CreditRetailDoc`** (`CIF*`, `BookingDate*`, `Security*`, `ProductType*`, `DocumentType*` → `RetailDocTypeChoices`)

---

## Step 2: Build 14 Static Folders & Apply Exclusive Security

1. In ACCE (**Browse > Root Folder**), pre-create all **14 Predefined Static folders**:
   - Shared Root (`1–4`): `/Enterprise Archiving System/Bank Departments/Risk & Remedial/Credit Control & Administration`
   - Business Lines & Static Facilities (`5–14`):
     - `.../Investigation`
     - `.../Large and SME`
     - `.../BBL`, `.../BBL/Secured`, `.../BBL/Unsecured`
     - `.../Mortgage`
     - `.../Remedial`
     - `.../Retail`, `.../Retail/Secured facilities`, `.../Retail/Unsecured facilities`
2. On **Folders**, **`CreditAdminDocument`** **Default Instance Security**, and **Search Templates**: grant access exclusively to **`CreditAdminGroup`** (View/Navigate/Download per role list) + **System Administrators** *(keep `Full Control`, `Modify Properties`, `Add to Folder`, `View Properties`, `Move Folder` intact)*.

---

## Step 3: Deploy `CreditAdminAutoFilingHandler.java` (1 Subscription for All 6 Lines!)

The starter prototype (`OG`) appears first — click **`Improved`** in the code header to view the compiler-verified handler supporting all 6 business lines, explicit `Retail` `" facilities"` folder mapping, and `Y+YYYY` dynamic subfolder creation:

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

- `resolveSegments(doc.getClassName(), doc.getProperties())`: Dispatches dynamically on each of the 6 subclass symbolic names instead of maintaining 6 separate Event Action JARs!
- `case "CreditInvestigationDoc"`: Enforces Diagram 1 path order (`Investigation / <CRN> / Y+YYYY / <InvestigationType> / <DocumentType>`), fixing the `Parent = Year` typo in the spec table.
- `case "CreditRetailDoc"`: Maps the shared `Security` lookup (`Secured`/`Unsecured`) cleanly to **`<Security> facilities`** (`Secured facilities` / `Unsecured facilities`) before inserting Year, `ProductType`, `CIF`, and `DocumentType`.
- `ensureFolderPath(...)`: Walks each segment lazily, catching **only** `ExceptionCode.E_OBJECT_NOT_FOUND` so concurrent or existing intermediate folders never fail.

1. Compile `CreditAdminAutoFilingHandler.java` against `Jace.jar`, export **ONLY the class** into `CreditAdminHandler.jar`, upload in ACCE (**New Event Action → Class**).
2. Open parent **`CreditAdminDocument > Subscriptions > New Subscription`**: bind **`Creation Event` ONLY** and **CHECK `Include subclasses`** so all 6 Business Lines trigger this single handler automatically!

---

## Step 4: Configure 6 Search Templates, Auditing & Reports

1. Build **6 ICN Search Templates** with **Export (CSV/Excel)** + **Save Options** enabled and exact mandatory criteria:
   - `Investigation`: `CRN` **Required (`*`)**; `CIF`, `ClientNameCR`, `DocumentType`, `InvestigationType`, `InvestigateDate` Editable.
   - `Mortgage`: **`ClientIDNumber` Required (`*`)**; `CIF`, `ClientName`, `DocumentType` Editable.
   - `Large & SME`, `BBL`, `Remedial`, `Retail`: **`CIF` Required (`*`)**; all remaining business-line fields Editable.
2. Enable **Audit Definitions** on **`CreditAdminDocument`** (`Create`, `Update/Amend`, `View/Download`, `Move`, `Delete`, plus inheritance downward) to feed the **Credit Admin Log Report**.
3. Configure Saved Report views supporting sorting (`Issuance date`, `Document Type`, `CIF`, `SN`) and CSV/Excel Export for **`Credit Admin Report`** & **`Log Report`**.

---

## Step 5: 10-Case QA Acceptance Test Matrix

| Test | Scenario Tested | Expected Verified Outcome | Pass? |
| :--- | :--- | :--- | :---: |
| **TC-01** | Upload `Investigation` (`CRN=CR-101`, `InvestigateDate=2024-06-15`, `Annual`, `I-Score Report`) | Auto-files under `.../Investigation/CR-101/Y2024/Annual/I-Score Report` | [ ] |
| **TC-02** | Upload `Large & SME` (`BookingDate=2024-05-01`, `CIF=CIF-500`, `Approval`) | Auto-files under `.../Large and SME/Y2024/CIF-500/Approval` | [ ] |
| **TC-03** | Upload `BBL` (`Security=Unsecured`, `BookingDate=2024-03-10`, `CIF=CIF-200`, `Insurance`) | Auto-files under `.../BBL/Unsecured/Y2024/CIF-200/Insurance` | [ ] |
| **TC-04** | Upload `Mortgage` (`CIF=CIF-900`, `ClientIDNumber=2900101...`, `Contract`) | Auto-files under `.../Mortgage/CIF-900/Contract` *(no Year folder!)* | [ ] |
| **TC-05** | Upload `Remedial` (`CIF=CIF-800`, `Checks and Bonds`) | Auto-files under `.../Remedial/CIF-800/Checks and Bonds` *(no Year folder!)* | [ ] |
| **TC-06** | Upload `Retail` (`Security=Secured`, `BookingDate=2024-09-16`, `Auto`, `CIF=CIF-300`, `NID`) | Maps `Secured` → `.../Retail/Secured facilities/Y2024/Auto/CIF-300/NID` | [ ] |
| **TC-07** | Open **Mortgage Search Template** leaving `CIF` blank and `ClientIDNumber` filled | Search **succeeds** (`CIF` is optional in Search!); blank `ClientIDNumber` blocks | [ ] |
| **TC-08** | Sign in as a non-`CreditAdminGroup` user | Blocked from browsing folders, running search templates, or viewing docs (`BR001`) | [ ] |
| **TC-09** | Export Search / Log Report after viewing + modifying a doc | CSV/Excel downloads cleanly with Action, User ID, Date/Time, and Versions | [ ] |
| **TC-10** | Confirm Ingestion & Scope Boundaries | Direct Check-Out/In or Xerox batch works; NO Maker/Checker BPM or Dashboard UI | [ ] |

Next, review every FileNet pitfall and all 34 topics in one quick reference at [ECM & FileNet Cheat Sheet & Labs Map →](#topic-303).

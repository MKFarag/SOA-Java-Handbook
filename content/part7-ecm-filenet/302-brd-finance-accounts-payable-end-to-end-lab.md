---
id: topic-302
slug: brd-finance-accounts-payable-end-to-end-lab
topicNumber: 302
title: 'BRD Project: Finance Payable End-to-End Lab'
part: 'Part 7: ECM & FileNet'
sectionNumber: 7
sectionTitle: 'Enterprise Case Studies: Banking BRDs'
versionBadge: Enterprise BRD
difficulty: Intermediate
readingTime: 7 min read
shortDescription: >-
  Build the full Finance Payable solution: DP0001/DP0002 & Branches lookups,
  PayableDocument with Xerox tracking, compiled PayableAutoFilingHandler.java, Auditing, and 8 QA tests.
prerequisites:
  - 'Translating a BRD to FileNet Design'
  - 'EventActionHandler Java Anatomy'
object: Payable Archiving Solution
action: Build & QA End-to-End
commandName: PayableAutoFilingHandler
synonyms:
  - PayableAutoFilingHandler
  - PayableDocument
  - XeroxBoxLocation
  - XeroxReferenceNumber
  - Auto filing Event Action
  - QA acceptance matrix
---

# BRD Project: Finance Payable End-to-End Lab

**Goal:** Build the entire **Finance Accounts Payable Archiving** architecture end-to-end — Choice List lookups (`DP0001`, `DP0002`, `Payable`, `TransactionType`, `Branches`), **`PayableDocument`** class with exact BRD fields (including Xerox box/reference tracking), static root folder tree, compiler-verified `PayableAutoFilingHandler.java`, Audit Definitions, reusable Reports/Search Templates, and an 8-case QA acceptance suite.

---

## Step 1: Create 4 Lookup Choice Lists & `PayableDocument` Class

1. In ACCE (**Data Design > Choice Lists**), create the BRD lookups:
   - `DepartmentChoices`: **`DP0001`** (`Branches`), **`DP0002`** (`Finance`)
   - `DocTypeChoices`: **`Payable`** (`Payable`)
   - `TransactionTypeChoices`: **`ACH-Transfer`**, **`Cheques`**, **`e. Finance`**, **`Others`**
   - `BranchChoices`: **`ZZ0001001`** (`Branch 01`) through **`ZZ0001032`** (`Branch 32`)
2. Create the exact 7 BRD Property Templates (plus optional `BranchCode` if multi-branch tagging is required):
   - `Department` (`String`), `DocumentType` (`String`), `TransactionDate` (`Date Time`), **`StaffNo` (`String`)**, `TransactionType` (`String`), `XeroxBoxLocation` (`String`), `XeroxReferenceNumber` (`String`).
3. Create Document Class **`Payable Document`** (`PayableDocument`) under `Document` *(or `FinanceDocument`)* and attach all fields, marking the 6 direct user fields **Required** while keeping **`StaffNo`** optional at entry so Java enforces `BR001` (`"9999"`).
4. Pre-create the static taxonomy root in ACCE (**Browse > Root Folder**):
   `/Enterprise Archiving System/Bank Departments/Finance/Payable`

---

## Step 2: Deploy `PayableAutoFilingHandler.java`

Compile the handler below against `Jace.jar` + `log4j-1.2.17.jar`, export ONLY the `.class` hierarchy to `PayableAutoFilingHandler.jar`, upload as an **Event Action**, and subscribe `PayableDocument` strictly to **`Creation Event` (Async)**.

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

---

## Step 3: Enable Auditing, Search Templates & Exportable Reports

1. **Audit Definitions (`BRD p.16`):** Open `PayableDocument > Audit Definitions` in ACCE and enable tracking for **Create**, **Modify/Update**, **View/Download**, **Move**, and **Delete** to feed the *Finance Documents Log Report*.
2. **ICN Entry Template:** Pre-select `PayableDocument`, enforce required inputs (`Department = DP0002`, `DocumentType = Payable`, `TransactionDate`, `TransactionType`, `XeroxBoxLocation`, `XeroxReferenceNumber`), and expose direct upload or Xerox batch ingestion.
3. **Reports & Saved Searches (`BRD p.14–15`):** Build ICN Saved Searches supporting CSV/PDF Export for **Accounts Payable Summary Report** and **Accounts Payable Detailed Report** (`Date From`, `Date To`, optional `StaffNo`, optional `TransactionType` defaulting `"All"`).

---

## Step 4: 8-Case QA Acceptance Test Matrix

Verify every BRD requirement against this live sign-off matrix before promoting to Production:

| Test Case | Action in ICN / ACCE | Expected System Behavior | Pass? |
| :--- | :--- | :--- | :---: |
| **TC-01** | Upload Payable with blank `XeroxBoxLocation` or `TransactionDate` | ICN blocks submission immediately (Required validation) | [ ] |
| **TC-02** | Upload Payable with `StaffNo = "10452"` on `2026-11-13` | Async Event files doc into `.../Payable/2026/11/13/10452/<TxType>/` | [ ] |
| **TC-03** | Upload Payable with **`StaffNo` left empty** (`BR001`) | Java fills `StaffNo = "9999"` and files under `.../9999/<TxType>/` | [ ] |
| **TC-04** | Upload multi-type packet with `Cheques` on cover page (`BR003`) | Packet classifies and files under `.../Cheques/` | [ ] |
| **TC-05** | Query `PayableDocument` in ACCE SQL View with `INFOLDER '.../2026/11/13/...'` | Returns filed documents cleanly (`This` first!) with Xerox fields | [ ] |
| **TC-06** | Run Accounts Payable Detailed Search & Export | Displays `DocumentType`, `TransactionDate`, `StaffNo`, `TransactionType`, `XeroxBoxLocation`, `XeroxReferenceNumber` | [ ] |
| **TC-07** | Inspect `PayableDocument` Audit History | Creation + property changes recorded with timestamp & user principal | [ ] |
| **TC-08** | Confirm No Maker/Checker BPM or Custom Dashboard UI exists | Scope remains clean (`Indefinite Retention`, SMTP Event Bot alerts) | [ ] |

Next, tackle a multi-business-line enterprise banking specification with 6 folder trees and 49 document types in [Credit Admin BRD: Multi-Business-Line FileNet Design →](#topic-304).

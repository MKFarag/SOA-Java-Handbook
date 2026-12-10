---
id: topic-302
slug: brd-finance-accounts-payable-end-to-end-lab
topicNumber: 302
title: 'BRD Project: Finance Payable End-to-End Lab'
part: 'Part 7: ECM & FileNet'
sectionNumber: 7
sectionTitle: 'Enterprise Case Study: Finance Payable BRD'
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

Click **`OG`** inside the code block to compare with naive prototype code that skips folder auto-creation and timezone normalization:

```java
package com.enterprise.filenet.events;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Date;
import org.apache.log4j.Logger;

import com.filenet.api.constants.AutoUniqueName;
import com.filenet.api.constants.DefineSecurityParentage;
import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.core.Folder;
import com.filenet.api.core.ObjectStore;
import com.filenet.api.core.ReferentialContainmentRelationship;
import com.filenet.api.engine.EventActionHandler;
import com.filenet.api.events.ObjectChangeEvent;
import com.filenet.api.exception.EngineRuntimeException;
import com.filenet.api.exception.ExceptionCode;
import com.filenet.api.property.FilterElement;
import com.filenet.api.property.Properties;
import com.filenet.api.property.PropertyFilter;
import com.filenet.api.util.Id;

public class PayableAutoFilingHandler implements EventActionHandler {

    private static final Logger LOG = Logger.getLogger(PayableAutoFilingHandler.class);
    private static final String ROOT_PAYABLE_PATH = "/Enterprise Archiving System/Bank Departments/Finance/Payable";
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Africa/Cairo");
    private static final String DEFAULT_STAFF_NO = "9999";

    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        PropertyFilter pf = new PropertyFilter();
        pf.addIncludeProperty(new FilterElement(null, null, null, "TransactionDate", null));
        pf.addIncludeProperty(new FilterElement(null, null, null, "StaffNo", null));
        pf.addIncludeProperty(new FilterElement(null, null, null, "TransactionType", null));
        pf.addIncludeProperty(new FilterElement(null, null, null, "DocumentTitle", null));

        ObjectStore os = event.getObjectStore();
        Document doc = Factory.Document.fetchInstance(os, event.get_SourceObjectId(), pf);
        Properties props = doc.getProperties();

        Date txDate = props.getDateTimeValue("TransactionDate");
        String staffNo = props.getStringValue("StaffNo");
        String txType = props.getStringValue("TransactionType");

        if (txDate == null || txType == null || txType.trim().isEmpty()) {
            LOG.warn("Missing TransactionDate or TransactionType; skipping auto-filing for " + doc.get_Id());
            return;
        }
        if (staffNo == null || staffNo.trim().isEmpty()) {
            staffNo = DEFAULT_STAFF_NO;
            props.putValue("StaffNo", staffNo);
            doc.save(RefreshMode.NO_REFRESH);
        }

        ZonedDateTime zdt = ZonedDateTime.ofInstant(txDate.toInstant(), BUSINESS_ZONE);
        String year = String.format("%04d", zdt.getYear());
        String month = String.format("%02d", zdt.getMonthValue());
        String day = String.format("%02d", zdt.getDayOfMonth());

        Folder targetFolder = ensureFolderPath(os, ROOT_PAYABLE_PATH, year, month, day, staffNo.trim(), txType.trim());
        ReferentialContainmentRelationship rcr = targetFolder.file(
            doc,
            AutoUniqueName.AUTO_UNIQUE,
            props.getStringValue("DocumentTitle"),
            DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE
        );
        rcr.save(RefreshMode.NO_REFRESH);
        LOG.info("Filed Payable doc " + doc.get_Id() + " under " + targetFolder.get_PathName());
    }

    private Folder ensureFolderPath(ObjectStore os, String basePath, String... segments) {
        Folder current = Factory.Folder.fetchInstance(os, basePath, null);
        String runningPath = basePath;
        for (String segment : segments) {
            runningPath = runningPath + "/" + segment;
            try {
                current = Factory.Folder.fetchInstance(os, runningPath, null);
            } catch (EngineRuntimeException ex) {
                if (ex.getExceptionCode() != ExceptionCode.E_OBJECT_NOT_FOUND) {
                    throw ex;
                }
                Folder created = current.createSubFolder(segment);
                created.save(RefreshMode.REFRESH);
                current = created;
            }
        }
        return current;
    }
}
```

<details data-type="og">
<summary>OG</summary>
<pre><code class="language-java">// Common brittle prototype pattern before BRD production hardening:
// 1. Assumes target folder already exists (throws E_OBJECT_NOT_FOUND on a new day!)
// 2. Uses java.util.Date.getYear()+1900 / UTC without ZoneId (midnight shifts day!)
// 3. Ignores BR001 blank StaffNo fallback ("9999")
Folder dayFolder = Factory.Folder.fetchInstance(
    os,
    "/Enterprise Archiving System/Bank Departments/Finance/Payable/" + rawDateStr,
    null
);
dayFolder.file(doc, AutoUniqueName.DO_NOT_AUTO_UNIQUE, title,
    DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE).save(RefreshMode.REFRESH);</code></pre>
<p>Prototypes often hardcode flat folder fetches and <code>DO_NOT_AUTO_UNIQUE</code> (failing whenever two payables share the same title or when a new date segment has not been created yet).</p>
</details>

### Line-by-Line Breakdown

- `BUSINESS_ZONE = ZoneId.of("Africa/Cairo")`: Prevents late-night UTC conversion from shifting a `23:30` local transaction onto the wrong calendar day folder!
- `if (staffNo == null || staffNo.trim().isEmpty())`: Implements **`BR001`** automatically by defaulting missing `StaffNo` to `"9999"` before creating folder segments.
- `ensureFolderPath(...)`: Walks `/YYYY` → `/MM` → `/DD` → `/<StaffNo>` → `/<TransactionType>`, fetching existing folders when present and catching **strictly** `ExceptionCode.E_OBJECT_NOT_FOUND` before creating missing child folders cleanly.
- `AutoUniqueName.AUTO_UNIQUE`: Allows multiple Payable receipts uploaded on the same day with identical titles without throwing duplicate containment name collisions.
- `DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE`: Files the document structurally into the date tree while preserving `PayableDocument`'s explicit class/policy ACL instead of letting folder ACLs override it.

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

Next, review every command, API call, and all 32 topics in one quick reference index at [ECM & FileNet Cheat Sheet & Labs Map →](#topic-303).

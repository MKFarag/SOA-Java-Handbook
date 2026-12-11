---
id: topic-289
slug: filenet-java-api-cheat-sheet
topicNumber: 289
title: FileNet Java API Cheat Sheet
part: 'Part 7: ECM & FileNet'
sectionNumber: 5
sectionTitle: 'Automation, Libraries & Java API'
versionBadge: FileNet Java API
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Compiler-verified Java snippets for fetching Documents with PropertyFilter,
  typed metadata getters/setters, SearchSQL queries via SearchScope, and folder filing.
prerequisites:
  - 'EventActionHandler Java Anatomy'
object: CE Java API
action: Query & Update Objects
commandName: Factory & SearchScope
synonyms:
  - Factory.Document.fetchInstance
  - Factory.Folder.fetchInstance
  - getProperties putValue
  - SearchScope fetchRows
  - ReferentialContainmentRelationship
---

# FileNet Java API Cheat Sheet

Copy-pasteable, **compiler-verified** Java patterns for everyday Content Engine API tasks inside `Jace.jar`.

---

## Reading, Updating & Searching Documents (`FileNetApiCookbook.java`)

```java
package com.enterprise.filenet.api;

import java.util.Date;
import java.util.Iterator;

import com.filenet.api.collection.RepositoryRowSet;
import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.core.ObjectStore;
import com.filenet.api.property.FilterElement;
import com.filenet.api.property.Properties;
import com.filenet.api.property.PropertyFilter;
import com.filenet.api.query.RepositoryRow;
import com.filenet.api.query.SearchSQL;
import com.filenet.api.query.SearchScope;
import com.filenet.api.util.Id;

public class FileNetApiCookbook {

    public void readWriteDocumentProperties(ObjectStore os, Id docId) {
        PropertyFilter pf = new PropertyFilter();
        pf.addIncludeProperty(new FilterElement(null, null, null, "VendorName", null));
        pf.addIncludeProperty(new FilterElement(null, null, null, "InvoiceDate", null));
        pf.addIncludeProperty(new FilterElement(null, null, null, "RetentionYears", null));

        Document doc = Factory.Document.fetchInstance(os, docId, pf);
        Properties props = doc.getProperties();

        String vendor = props.getStringValue("VendorName");
        Date invoiceDate = props.getDateTimeValue("InvoiceDate");
        Integer years = props.getInteger32Value("RetentionYears");

        props.putValue("VendorName", vendor != null ? vendor.trim() : "Unknown");
        doc.save(RefreshMode.NO_REFRESH);
    }

    public void runSearchSql(ObjectStore os) {
        SearchSQL sql = new SearchSQL(
            "SELECT This, DocumentTitle, InvoiceStatus FROM VendorInvoice " +
            "WHERE InvoiceStatus = 'Pending' AND This INFOLDER '/Finance/Invoices'"
        );
        SearchScope scope = new SearchScope(os);
        RepositoryRowSet rows = scope.fetchRows(sql, 100, null, Boolean.TRUE);

        Iterator<?> it = rows.iterator();
        while (it.hasNext()) {
            RepositoryRow row = (RepositoryRow) it.next();
            String title = row.getProperties().getStringValue("DocumentTitle");
            String status = row.getProperties().getStringValue("InvoiceStatus");
            System.out.println(title + " -> " + status);
        }
    }
}
```

### Line-by-Line Breakdown

- `pf.addIncludeProperty(new FilterElement(null, null, null, "VendorName", null))`: Explicitly requests only needed Symbolic Names so `fetchInstance` never loads unneeded properties or binary pointers.
- `props.getStringValue(...)` / `getDateTimeValue(...)` / `getInteger32Value(...)`: Type-safe getters on `com.filenet.api.property.Properties` matching FileNet `String`, `DateTime`, and `Integer32` schemas.
- `props.putValue("VendorName", ...)`: Updates an in-memory property value (persists only when `doc.save(...)` executes).
- `new SearchScope(os)` + `scope.fetchRows(sql, 100, null, Boolean.TRUE)`: Runs SearchSQL against `os` with page size `100` and continuable pagination enabled (`Boolean.TRUE`).
- `(RepositoryRow) it.next()`: Extracts selected scalar properties cleanly without instantiating full `Document` stubs unless `This` is needed.

---

## Quick Method Mapping Reference

| Task | CE Java API Call |
| :--- | :--- |
| Fetch doc by `Id` | `Factory.Document.fetchInstance(os, id, pf)` |
| Fetch folder by path | `Factory.Folder.fetchInstance(os, "/Finance/Payable", null)` |
| Create subfolder safely | `Folder sub = parent.createSubFolder("2026"); sub.save(RefreshMode.REFRESH);` |
| File document into folder | `ReferentialContainmentRelationship rcr = folder.file(doc, AutoUniqueName.AUTO_UNIQUE, title, DefineSecurityParentage.DO_NOT_DEFINE_SECURITY_PARENTAGE); rcr.save(RefreshMode.NO_REFRESH);` |
| Read `List` property | `StringList list = props.getStringListValue("Tags");` |
| Check missing object | Catch `EngineRuntimeException` where `ex.getExceptionCode() == ExceptionCode.E_OBJECT_NOT_FOUND` |

See folder auto-creation + document filing working inside full banking handlers in [BRD 1: Finance Accounts Payable →](#topic-301) and [BRD 2: Credit Admin →](#topic-302). Next, wrap up automation concepts in [Audit Events & Workflow Overview →](#topic-290).

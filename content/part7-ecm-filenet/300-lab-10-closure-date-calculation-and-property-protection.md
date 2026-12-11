---
id: topic-300
slug: lab-10-closure-date-calculation-and-property-protection
topicNumber: 300
title: 'Lab 10: Closure Date Calculation & Property Protection'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 10
difficulty: Intermediate
readingTime: 5 min read
shortDescription: >-
  Spec blueprint for auto-computing ClosureDate = DateCreated + RetentionYears (UTC),
  testing 10-yr/5-yr/Min>=1 validation, and comparing Read Only vs #CREATOR-OWNER locks.
prerequisites:
  - 'Lab 9: Serial Number Event Action & Subscription'
  - 'Property Templates & Property Definitions'
  - 'Document Permissions & #CREATOR-OWNER'
object: ClosureDate Event Action
action: Compute & Protect Date
commandName: ClosureDateHandler
synonyms:
  - Lab 10 FileNet
  - ClosureDateHandler
  - RetentionYears Min 1
  - Settability Read Only vs Modification Access
  - '#CREATOR-OWNER protection'
---

# Lab 10: Closure Date Calculation & Property Protection

> [!NOTE]
> **Requirement Brief:** Create class **`RetentionDocument`** where **`ClosureDate = DateCreated + RetentionYears`** (UTC) is calculated on creation by Java, enforce **`RetentionYears >= 1`** Required at upload, and analyze why **`Modification Access Required`** still lets **`#CREATOR-OWNER`** edit unless adjusted.

---

## 1. Property Templates & Class (`RetentionDocument`, Parent = `Document`)

| Property (`SymbolicName`) | Display Name | Data Type | Required (`*`) | Validation / Settability Rule |
| :--- | :--- | :--- | :---: | :--- |
| `RetentionYears` | Retention Years | `Integer32` | **Yes (`*`)** | `More` tab: **Value required** + **Minimum value = `1`** |
| `ClosureDate` | Closure Date | `Date Time` *(with space)* | — | Keep **`Read/Write`** (`Read Only` breaks async Java `doc.save()`!) |

---

## 2. Java Event Action Code (`ClosureDateHandler.java`)

The original Lab 10 `Calendar` version (`OG`) shows first — click **`Improved`** in the code header for the clean 1-line `java.time` version:

```java
package com.enterprise.filenet.events;

import java.time.ZoneOffset;
import java.util.Date;

import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.engine.EventActionHandler;
import com.filenet.api.events.ObjectChangeEvent;
import com.filenet.api.exception.EngineRuntimeException;
import com.filenet.api.property.Properties;
import com.filenet.api.util.Id;

public class ClosureDateHandler implements EventActionHandler {
    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        Document doc = Factory.Document.fetchInstance(event.getObjectStore(), event.get_SourceObjectId(), null);
        Properties props = doc.getProperties();

        if (props.getDateTimeValue("ClosureDate") != null) return;

        Date created = props.getDateTimeValue("DateCreated");
        Integer years = props.getInteger32Value("RetentionYears");
        if (created == null || years == null || years < 1) return;

        Date closureDate = Date.from(created.toInstant().atZone(ZoneOffset.UTC).plusYears(years).toInstant());
        props.putValue("ClosureDate", closureDate);
        doc.save(RefreshMode.NO_REFRESH);
    }
}
```

<details data-type="og">
<summary>OG</summary>

```java
package com.training.events;

import java.util.Calendar;
import java.util.Date;
import java.util.TimeZone;

import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.core.ObjectStore;
import com.filenet.api.engine.EventActionHandler;
import com.filenet.api.events.ObjectChangeEvent;
import com.filenet.api.exception.EngineRuntimeException;
import com.filenet.api.property.Properties;
import com.filenet.api.util.Id;

public class ClosureDateHandler implements EventActionHandler {
    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        ObjectStore os = event.getObjectStore();
        Id id = event.get_SourceObjectId();
        Document doc = Factory.Document.fetchInstance(os, id, null);
        Properties props = doc.getProperties();

        Date createdDate = props.getDateTimeValue("DateCreated");
        Integer retentionYears = props.getInteger32Value("NTIQAL10RetentionYears");
        if (createdDate == null || retentionYears == null || retentionYears.intValue() < 1) {
            return;
        }

        Calendar calendar = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        calendar.setTime(createdDate);
        calendar.add(Calendar.YEAR, retentionYears.intValue());
        Date closureDate = calendar.getTime();

        props.putValue("NTIQAL10ClosureDate", closureDate);
        doc.save(RefreshMode.REFRESH);
        System.out.println("ClosureDateHandler Calculated: " + closureDate);
    }
}
```

Original Lab 10 handler: uses verbose `Calendar` math instead of a 1-line `java.time` addition, omits the `ClosureDate` overwrite check, and calls `RefreshMode.REFRESH`.

</details>

### Line-by-Line Breakdown

- `if (props.getDateTimeValue("ClosureDate") != null) return;`: Skips recalculation if `ClosureDate` is already filled.
- `if (created == null || years == null || years < 1) return;`: Early guard avoids null/invalid arithmetic.
- `created.toInstant().atZone(ZoneOffset.UTC).plusYears(years)`: Clean 1-line leap-year-safe UTC date math replacing `Calendar`.
- `doc.save(RefreshMode.NO_REFRESH)`: Saves `ClosureDate` without a redundant server re-fetch.

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — RetentionYears Schema, Event Action &amp; Creation Subscription</summary>

1. Create `RetentionYears` (`Integer32`, `Value required`, `Min = 1`) and `ClosureDate` (`Date Time`), create `RetentionDocument`, and attach both properties.

![RetentionYears Property Definition setting Required and Min Value >= 1 in ACCE](/images/ecm/lab10-retention-years-min1.webp)

2. Compile `ClosureDateHandler.java` against `Jace.jar`, upload ONLY the class JAR into a new Event Action, and subscribe **`RetentionDocument`** strictly to **`Creation Event` ONLY** (Async).

![Event Action linked to ClosureDate Code Module in ACCE](/images/ecm/lab10-event-action-code-module.webp)

![Creation-only Subscription attached to RetentionDocument](/images/ecm/lab10-subscription-creation-only.webp)

</details>

---

## 3. Live Test Matrix & Property Locking Tradeoffs

| Test / Locking Setting | Java Event Handler | Unrelated Non-Admin User | Original Creator (`#CREATOR-OWNER`) |
| :--- | :--- | :--- | :--- |
| **Test 1–2 (`RetentionYears = 10` & `5`)** | Stamps `+10y` / `+5y` UTC cleanly | Can view computed `ClosureDate` | Can view computed `ClosureDate` |
| **Test 3 (`RetentionYears` blank)** | N/A — blocked before upload | Blocked (`"This value is required"`) | Blocked (`"This value is required"`) |
| **`Settability = Read Only`** | **BREAKS handler** (`doc.save()` fails!) | Blocked | Blocked |
| **`Modification Access Required = Modify all properties`** | **Handler Succeeds** | **Blocked** *(lacks right)* | **Still Allowed** *(default `Full Control` grant!)* |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Live Runs (10yr, 5yr, Required) &amp; #CREATOR-OWNER Diagnosis</summary>

1. Upload docs with `Retention Years = 10` and `5` leaving `Closure Date` blank → refresh Properties to verify exact `+10` / `+5` year offsets, then test submitting blank `Retention Years` (`"This value is required"`).

![ICN Properties panel confirming ClosureDate calculated 10 years ahead](/images/ecm/lab10-navigator-closure-date-filled.webp)

![Required field validation blocking Add when RetentionYears is empty](/images/ecm/lab10-required-validation-error.webp)

2. On `RetentionDocument > Property Definitions > ClosureDate > More`, set **`Modification Access Required = Modify all properties`**, then check a created document's **`Security` tab** to confirm **`#CREATOR-OWNER` holds `Full Control`**.

![Property Definition More tab showing Modification Access Required](/images/ecm/lab10-modification-access-required.webp)

![Document Security tab revealing #CREATOR-OWNER Full Control default grant](/images/ecm/lab10-creator-owner-full-control.webp)

</details>

Next: [BRD 1: Finance Accounts Payable (v1.8) →](#topic-301)

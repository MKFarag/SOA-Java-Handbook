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
readingTime: 6 min read
shortDescription: >-
  Compute ClosureDate = DateCreated + RetentionYears in UTC Java code, test 10-yr/5-yr
  plus Min>=1 validation live, and inspect #CREATOR-OWNER Full Control vs property locks.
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

**Goal:** Automatically compute **`ClosureDate = DateCreated + RetentionYears`** (UTC) on document creation using a compiled Java Event Action, test **`RetentionYears = 10`**, **`RetentionYears = 5`**, and **`Required + Min >= 1`** validation in ICN, then diagnose why **`Modification Access Required`** still leaves **`#CREATOR-OWNER`** able to edit unless adjusted.

---

## Step 1: Model `RetentionDocument`, `RetentionYears` & `ClosureDate`

1. Create Property Templates under **Data Design > Property Templates**:
   - `RetentionYears` (`Integer32`, single-value)
   - `ClosureDate` (`Date Time` — remember the space!)
2. Create class **`Retention Document`** (`RetentionDocument`) under `Document` and attach both fields as Property Definitions:
   - On **`RetentionYears > More`** tab: check **Value required** and set **Minimum value = `1`**.
   - Keep **`ClosureDate`** optional at upload and **`Read/Write`** *(important — `Read Only` blocks async Event Action saves!)*.

![RetentionYears Property Definition setting Required and Min Value >= 1 in ACCE](/images/ecm/lab10-retention-years-min1.webp)

---

## Step 2: Compile & Deploy `ClosureDateHandler.java`

Write `ClosureDateHandler.java` and compile against `Jace.jar` *(original Lab 10 `Calendar` version shows by default — click **`Improved`** in the code header for the clean 1-line `java.time` version)*:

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

Deploy `ClosureDateHandler.jar` as a new **Event Action** (`com.enterprise.filenet.events.ClosureDateHandler`) and subscribe **`RetentionDocument`** strictly to **`Creation Event` ONLY** *(never `Update Event`!)* with async execution.

![Event Action linked to ClosureDate Code Module in ACCE](/images/ecm/lab10-event-action-code-module.webp)

![Creation-only Subscription attached to RetentionDocument](/images/ecm/lab10-subscription-creation-only.webp)

---

## Step 3: Run All 3 Live Verification Scenarios in ICN

1. **Test 1 (`Retention Years = 10`):** Leave `ClosureDate` blank → Add → refresh Properties: `ClosureDate` equals `Added On + 10 calendar years`.
2. **Test 2 (`Retention Years = 5`):** Repeat with `5` → `ClosureDate` equals `Added On + 5 years` (`09/12/2026` → `09/12/2031`):

![ICN Properties panel confirming ClosureDate calculated 10 years ahead](/images/ecm/lab10-navigator-closure-date-filled.webp)

3. **Test 3 (Missing Required `Retention Years`):** Try submitting the form with `Retention Years` empty → ICN immediately blocks submission (`"This value is required"`):

![Required field validation blocking Add when RetentionYears is empty](/images/ecm/lab10-required-validation-error.webp)

---

## Step 4: Diagnose Property Protection (`Settability` vs. `#CREATOR-OWNER`)

| Attempted Locking Strategy | Effect on Event Action Handler | Effect on Other Users | Effect on Document Creator |
| :--- | :--- | :--- | :--- |
| **`Settability = Read Only`** | **BREAKS Event Action** *(cannot update asynchronously after creation!)* | Blocked | Blocked |
| **`Settability = Read/Write` + `Modification Access Required = Modify all properties`** | **Event Action Succeeds** | **Blocked!** *(without `Modify all properties`)* | **Still Allowed** *(because `#CREATOR-OWNER` grants Full Control by default!)* |

![Property Definition More tab showing Modification Access Required](/images/ecm/lab10-modification-access-required.webp)

![Document Security tab revealing #CREATOR-OWNER Full Control default grant](/images/ecm/lab10-creator-owner-full-control.webp)

> [!TIP]
> **Key Architecture Lesson:** `Modification Access Required = Modify all properties` keeps your Java Event Action running and blocks unauthorized reviewers/viewers — just remember to modify `#CREATOR-OWNER` inside **Default Instance Security** if even the original uploader must not edit `ClosureDate` manually!

You have finished all 10 core labs! Apply everything to an enterprise banking spec in [Translating a BRD to FileNet Design →](#topic-301).

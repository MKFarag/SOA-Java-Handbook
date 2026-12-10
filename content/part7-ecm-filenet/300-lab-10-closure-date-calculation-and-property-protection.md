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

Compile `ClosureDateHandler.java` below against `Jace.jar` + `log4j-1.2.17.jar` (click **`OG`** to compare with the original Lab 10 `Calendar` version):

```java
package com.enterprise.filenet.events;

import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.Date;
import org.apache.log4j.Logger;

import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.core.ObjectStore;
import com.filenet.api.engine.EventActionHandler;
import com.filenet.api.events.ObjectChangeEvent;
import com.filenet.api.exception.EngineRuntimeException;
import com.filenet.api.property.FilterElement;
import com.filenet.api.property.Properties;
import com.filenet.api.property.PropertyFilter;
import com.filenet.api.util.Id;

public class ClosureDateHandler implements EventActionHandler {

    private static final Logger LOG = Logger.getLogger(ClosureDateHandler.class);
    private static final String PROP_DATE_CREATED = "DateCreated";
    private static final String PROP_RETENTION_YEARS = "RetentionYears";
    private static final String PROP_CLOSURE_DATE = "ClosureDate";

    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        PropertyFilter pf = new PropertyFilter();
        pf.addIncludeProperty(new FilterElement(null, null, null, PROP_DATE_CREATED, null));
        pf.addIncludeProperty(new FilterElement(null, null, null, PROP_RETENTION_YEARS, null));
        pf.addIncludeProperty(new FilterElement(null, null, null, PROP_CLOSURE_DATE, null));

        ObjectStore os = event.getObjectStore();
        Document doc = Factory.Document.fetchInstance(os, event.get_SourceObjectId(), pf);
        Properties props = doc.getProperties();

        if (props.getDateTimeValue(PROP_CLOSURE_DATE) != null) {
            return; // Idempotency guard
        }

        Date created = props.getDateTimeValue(PROP_DATE_CREATED);
        Integer years = props.getInteger32Value(PROP_RETENTION_YEARS);
        if (created == null || years == null || years < 1) {
            LOG.warn("Skipped ClosureDate calculation for doc " + event.get_SourceObjectId());
            return;
        }

        ZonedDateTime targetUtc = ZonedDateTime.ofInstant(created.toInstant(), ZoneOffset.UTC)
            .plusYears(years.longValue());
        Date closureDate = Date.from(targetUtc.toInstant());

        props.putValue(PROP_CLOSURE_DATE, closureDate);
        doc.save(RefreshMode.NO_REFRESH);
        LOG.info("Calculated " + PROP_CLOSURE_DATE + "=" + targetUtc + " for doc " + doc.get_Id());
    }
}
```

<details data-type="og">
<summary>OG</summary>
<pre><code class="language-java">package com.training.events;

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
        if (createdDate == null || retentionYears == null || retentionYears.intValue() &lt; 1) {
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
}</code></pre>
<p>Original Lab 10 PDF handler: relies on mutable <code>java.util.Calendar</code>, fetches all document properties via <code>null</code> filter, lacks idempotency check for already populated dates, hardcodes classroom property names, and calls <code>RefreshMode.REFRESH</code>.</p>
</details>

### Line-by-Line Breakdown

- `PropertyFilter pf`: Fetches only `DateCreated`, `RetentionYears`, and `ClosureDate` instead of loading the entire metadata object.
- `if (props.getDateTimeValue(PROP_CLOSURE_DATE) != null)`: Prevents recalculating or overwriting manually approved retention overrides on duplicate triggers.
- `if (created == null || years == null || years < 1)`: Guard clause ensures invalid inputs log cleanly instead of throwing uncaught `NullPointerException`.
- `ZonedDateTime.ofInstant(created.toInstant(), ZoneOffset.UTC).plusYears(...)`: Clean, immutable leap-year-safe date math in UTC (`java.time`), replacing legacy `java.util.Calendar`.
- `Date.from(targetUtc.toInstant())`: Converts cleanly back into `java.util.Date` expected by FileNet's `Properties.putValue(...)`.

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

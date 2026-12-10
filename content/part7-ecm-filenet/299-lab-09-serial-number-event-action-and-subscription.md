---
id: topic-299
slug: lab-09-serial-number-event-action-and-subscription
topicNumber: 299
title: 'Lab 9: Serial Number Event Action & Subscription'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 09
difficulty: Intermediate
readingTime: 6 min read
shortDescription: >-
  Build, compile, export SerialNumberHandler.jar, register an Event Action (Class),
  subscribe an isolated test class to Creation Event, and compare Improved vs. OG code.
prerequisites:
  - 'Lab 8: ICN Repository, Desktop & Theme'
  - 'FileNet Libraries & Eclipse Setup'
  - 'EventActionHandler Java Anatomy'
object: SerialNumber Event Action
action: Deploy & Trigger Java
commandName: SerialNumberHandler
synonyms:
  - Lab 9 FileNet
  - SerialNumberHandler
  - Export compiled class JAR
  - Run synchronously unchecked
  - Creation Event subscription
---

# Lab 9: Serial Number Event Action & Subscription

**Goal:** Automatically generate a unique `SerialNumber` every time a document is created by building `SerialNumberHandler.jar` against `Jace.jar`, registering an ACCE **Event Action** (`Class` + inline Code Module), binding a **`Creation Event`** subscription (`Include subclasses` unchecked), and verifying live output in ICN.

---

## Step 1: Check/Attach `SerialNumber` & Write `SerialNumberHandler.java`

1. First check **Data Design > Property Templates** in ACCE — FileNet shares Property Templates across the whole Object Store, so reuse `SerialNumber` (`String`, **`Read/Write`**) if present (or create it if missing) and attach it to an isolated test class (`VendorContract` / `NationalIDDocument`).
2. In Eclipse *(or CLI via [FileNet Libraries](#topic-287))*, attach `Jace.jar` and `log4j-1.2.17.jar` on the Build Path:

![Eclipse Build Path showing Jace.jar attached cleanly](/images/ecm/lab09-eclipse-libraries-jace.webp)

3. Create `SerialNumberHandler.java` *(compiler-verified below)*. Click **`OG`** to compare with the original Lab 9 script:

```java
package com.enterprise.filenet.events;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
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

public class SerialNumberHandler implements EventActionHandler {

    private static final Logger LOG = Logger.getLogger(SerialNumberHandler.class);
    private static final String PROP_SERIAL = "SerialNumber";
    private static final String PREFIX = "DOC-";
    private static final DateTimeFormatter FMT =
        DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(ZoneOffset.UTC);

    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        PropertyFilter pf = new PropertyFilter();
        pf.addIncludeProperty(new FilterElement(null, null, null, PROP_SERIAL, null));

        ObjectStore os = event.getObjectStore();
        Document doc = Factory.Document.fetchInstance(os, event.get_SourceObjectId(), pf);

        Properties props = doc.getProperties();
        String existing = props.getStringValue(PROP_SERIAL);
        if (existing != null && !existing.trim().isEmpty()) {
            return; // Idempotency guard: never overwrite an existing serial number
        }

        String ts = FMT.format(Instant.now());
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String serial = PREFIX + ts + "-" + suffix;

        props.putValue(PROP_SERIAL, serial);
        doc.save(RefreshMode.NO_REFRESH);
        LOG.info("Assigned " + PROP_SERIAL + "=" + serial + " to doc " + doc.get_Id());
    }
}
```

<details data-type="og">
<summary>OG</summary>
<pre><code class="language-java">package com.training.events;

import java.text.SimpleDateFormat;
import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.core.ObjectStore;
import com.filenet.api.engine.EventActionHandler;
import com.filenet.api.events.ObjectChangeEvent;
import com.filenet.api.exception.EngineRuntimeException;
import com.filenet.api.util.Id;

public class SerialNumberHandler implements EventActionHandler {
    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        String timeStamp = new SimpleDateFormat("yyyyMMddHHmmssSSS").format(new java.util.Date());
        ObjectStore os = event.getObjectStore();
        Id id = event.get_SourceObjectId();
        Document doc = Factory.Document.fetchInstance(os, id, null);
        doc.getProperties().putValue("SerialNumber", "Basel" + timeStamp);
        doc.save(RefreshMode.REFRESH);
        System.out.println("SerialNumberHandler Executed: " + timeStamp);
    }
}</code></pre>
<p>Original Lab 9 PDF handler: uses non-thread-safe <code>SimpleDateFormat</code> without UTC zone, fetches full object via <code>null</code> PropertyFilter, lacks idempotency check and UUID uniqueness suffix, hardcodes <code>"Basel"</code>, writes raw stdout, and calls <code>RefreshMode.REFRESH</code>.</p>
</details>

### Line-by-Line Breakdown

- `DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(ZoneOffset.UTC)`: Thread-safe UTC formatter replacing `SimpleDateFormat`.
- `PropertyFilter pf`: Fetches **only** `SerialNumber` rather than pulling the whole document property map (`null`).
- `if (existing != null && !existing.trim().isEmpty())`: Prevents overwriting an already generated serial if the event replays.
- `UUID.randomUUID().toString().substring(0, 6)`: Eliminates duplicate serial collisions when two documents save in the same millisecond.
- `doc.save(RefreshMode.NO_REFRESH)`: Saves efficiently inside an async background event without an extra round-trip read.

4. Right-click project → **Export → Java → JAR file**: select **ONLY your compiled class package** (`SerialNumberHandler.jar` — never include `Jace.jar`!):

![Eclipse JAR Export wizard selecting compiled handler class without Jace.jar](/images/ecm/lab09-eclipse-jar-export.webp)

---

## Step 2: Register Event Action & Inline Code Module in ACCE

1. Open **ACCE → Object Store → Events, Actions, Processes → Event Actions → New Event Action**.
2. Choose Action Type **`Event Action`** → Specify Type **`Class`** *(not JavaScript)* → enter exact FQCN: `com.enterprise.filenet.events.SerialNumberHandler`.

![ACCE New Event Action setting Event Action type and Java Class handler FQCN](/images/ecm/lab09-acce-event-action-type.webp)

3. Enable **Configure Code Module → Load from file**, attach `SerialNumberHandler.jar` as a Content Element, review Summary, and **Finish**:

![Uploading SerialNumberHandler.jar inline via Configure Code Module](/images/ecm/lab09-code-module-upload.webp)

---

## Step 3: Subscribe Target Class (`Creation Event`, `Include subclasses` Unchecked)

1. Open your isolated **`Document Class > Subscriptions > New Subscription`**.
2. Under **Triggers**, check **`Creation Event`** **ONLY** *(leave `Update Event` unchecked to avoid infinite loops!)*.

![Subscription Triggers configured strictly for Creation Event](/images/ecm/lab09-subscription-triggers.webp)

3. Select your Event Action, verify **`Enable this subscription`** is checked, keep **`Include subclasses`** and **`Run synchronously`** **unchecked** (async mode), and **Finish**:

![Subscription execution options with async execution and Include subclasses unchecked](/images/ecm/lab09-subscription-async-options.webp)

---

## Step 4: Upload Blank in ICN (`BEFORE`) & Refresh Properties (`AFTER`)

1. Open ICN **Add Document**, select your subscribed class, leave **`Serial Number` completely blank**, and click **Add**:

![ICN Add Document modal BEFORE upload with SerialNumber field intentionally blank](/images/ecm/lab09-navigator-serialnumber-blank.webp)

2. Wait ~1–2 seconds for the async queue, reopen/refresh **Properties**, and confirm `SerialNumber` is filled automatically:

![ICN document properties AFTER creation showing auto-generated SerialNumber](/images/ecm/lab09-navigator-serialnumber-filled.webp)

Next, read `DateCreated` + `RetentionYears` from the document to calculate `ClosureDate` and explore field locking in [Lab 10: Closure Date Calculation & Property Protection →](#topic-300).

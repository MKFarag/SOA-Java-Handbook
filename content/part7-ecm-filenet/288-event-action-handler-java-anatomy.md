---
id: topic-288
slug: event-action-handler-java-anatomy
topicNumber: 288
title: EventActionHandler Java Anatomy
part: 'Part 7: ECM & FileNet'
sectionNumber: 5
sectionTitle: 'Automation, Libraries & Java API'
versionBadge: FileNet Java API
difficulty: Intermediate
readingTime: 5 min read
shortDescription: >-
  Upgrade beginner FileNet event handlers with PropertyFilter, idempotency
  checks, RefreshMode.NO_REFRESH, and Log4j — compare against the minimal OG pattern.
prerequisites:
  - 'FileNet Libraries & Eclipse Setup'
object: EventActionHandler
action: Implement Java Handler
commandName: onEvent(ObjectChangeEvent, Id)
synonyms:
  - EventActionHandler
  - ObjectChangeEvent
  - PropertyFilter
  - RefreshMode.NO_REFRESH
  - Idempotency guard
---

# `EventActionHandler` Java Anatomy

Every custom FileNet Event Action implements `com.filenet.api.engine.EventActionHandler` and overrides one method: `onEvent(ObjectChangeEvent event, Id subscriptionId)`.

Beginner examples often call `fetchInstance(os, id, null)` and `doc.save(RefreshMode.REFRESH)` without checking existing values. The upgraded pattern below avoids unnecessary database overhead, prevents infinite loops, and uses thread-safe `java.time` APIs.

---

## Production Pattern vs. Minimal `OG` Pattern

All code shown here is **verified to compile cleanly with `javac` against `Jace.jar` + `log4j-1.2.17.jar`**. Click **`OG`** to compare with the bare minimal pattern commonly taught in introductory labs:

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
<p>Original minimal pattern: passes <code>null</code> PropertyFilter (fetches all metadata + ACL overhead), uses non-thread-safe <code>SimpleDateFormat</code> without timezone, lacks an idempotency guard, uses hardcoded prefix, writes stdout, and calls <code>RefreshMode.REFRESH</code> needlessly.</p>
</details>

### Line-by-Line Breakdown

- `DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(ZoneOffset.UTC)`: Immutable, thread-safe `java.time` formatter locked to UTC (`SimpleDateFormat` is not thread-safe!).
- `PropertyFilter pf`: Instructs CPE to fetch **only** `SerialNumber` instead of hydrating every document property, content metadata, and full ACL list.
- `event.get_SourceObjectId()`: Returns the `Id` of the document that triggered the event — always call `Factory.Document.fetchInstance(...)` instead of reading partial event copies.
- `if (existing != null && !existing.trim().isEmpty())`: **Idempotency guard** — if the event retries or re-fires, existing serial numbers are never clobbered.
- `UUID.randomUUID().toString().substring(0, 6)`: Prevents millisecond collisions when concurrent uploads arrive at the exact same instant.
- `doc.save(RefreshMode.NO_REFRESH)`: Saves the updated property back to the database without forcing an unnecessary round-trip re-fetch at the end of an async handler.
- `LOG.info(...)`: Sends structured diagnostics directly to the WebSphere/Liberty server log instead of swallowing output into `System.out`.

---

## 5 Upgrades That Make Handlers Production-Grade

| Improvement | Why It Matters on Real Servers |
| :--- | :--- |
| **1. Targeted `PropertyFilter`** | Cuts RPC payload and DB reads instead of passing `null` |
| **2. Idempotency Guard** | Safe against async queue retries or accidental duplicate triggers |
| **3. `java.time` (`UTC` / `ZoneId`)** | Replaces thread-unsafe `SimpleDateFormat` and `Calendar` mutations |
| **4. `RefreshMode.NO_REFRESH`** | Skips redundant property re-fetch when `doc` isn't read again after `save()` |
| **5. `Log4j` Logger** | Integrates with enterprise log rotation and log levels (`INFO` / `WARN`) |

Next, grab reusable snippets for reading/writing properties, filing folders, and running SearchSQL from Java in [FileNet Java API Cheat Sheet →](#topic-289).

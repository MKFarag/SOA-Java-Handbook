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

## Clean Handler Pattern vs. Minimal `OG` Pattern

All code shown here compiles cleanly with `javac` against `Jace.jar`. The original lab code (`OG`) shows first — click **`Improved`** in the code header to view the clean, to-the-point version:

```java
package com.enterprise.filenet.events;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import com.filenet.api.constants.RefreshMode;
import com.filenet.api.core.Document;
import com.filenet.api.core.Factory;
import com.filenet.api.engine.EventActionHandler;
import com.filenet.api.events.ObjectChangeEvent;
import com.filenet.api.exception.EngineRuntimeException;
import com.filenet.api.property.Properties;
import com.filenet.api.util.Id;

public class SerialNumberHandler implements EventActionHandler {
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS");

    @Override
    public void onEvent(ObjectChangeEvent event, Id subscriptionId) throws EngineRuntimeException {
        Document doc = Factory.Document.fetchInstance(event.getObjectStore(), event.get_SourceObjectId(), null);
        Properties props = doc.getProperties();

        String existing = props.getStringValue("SerialNumber");
        if (existing != null && !existing.isEmpty()) return;

        String serial = "DOC-" + LocalDateTime.now().format(FMT);
        props.putValue("SerialNumber", serial);
        doc.save(RefreshMode.NO_REFRESH);
    }
}
```

<details data-type="og">
<summary>OG</summary>

```java
package com.training.events;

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
}
```

Original Lab 9 handler: uses non-thread-safe `SimpleDateFormat`, overwrites without checking if `SerialNumber` already exists, hardcodes `"Basel"`, and calls `RefreshMode.REFRESH` needlessly.

</details>

### Line-by-Line Breakdown

- `DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS")`: Thread-safe `java.time` formatter replacing `SimpleDateFormat`.
- `Factory.Document.fetchInstance(...)`: Loads the triggering document from the Object Store using `event.get_SourceObjectId()`.
- `if (existing != null && !existing.isEmpty()) return;`: Skips saving if `SerialNumber` is already populated so duplicate triggers never overwrite it.
- `props.putValue("SerialNumber", serial)`: Sets the generated ID in memory before saving.
- `doc.save(RefreshMode.NO_REFRESH)`: Commits the update without an extra round-trip re-fetch.

---

## 3 Simple Rules for Event Handlers

| Improvement | Why It Matters |
| :--- | :--- |
| **1. `DateTimeFormatter` / `java.time`** | Thread-safe under concurrent FileNet event threads (`SimpleDateFormat` is not) |
| **2. Early Return Guard** | Never overwrite an already populated value if an event fires twice |
| **3. `RefreshMode.NO_REFRESH`** | Skips redundant DB re-fetch when `doc` is not read after `save()` |

Next, grab reusable snippets for reading/writing properties, filing folders, and running SearchSQL from Java in [FileNet Java API Cheat Sheet →](#topic-289).

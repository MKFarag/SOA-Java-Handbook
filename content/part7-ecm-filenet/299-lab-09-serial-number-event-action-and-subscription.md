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
readingTime: 5 min read
shortDescription: >-
  Spec blueprint for auto-generating SerialNumber on document creation: property
  setup, SerialNumberHandler.java (OG default + Improved toggle), Code Module JAR, and Subscription.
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

> [!NOTE]
> **Requirement Brief:** Auto-populate a `SerialNumber` string whenever a new document is created in an isolated test class (`VendorContract`) using a compiled Java **`EventActionHandler`** + inline Code Module JAR + async **`Creation Event`** subscription.

---

## 1. Schema & Build Configuration

| Component | Target Specification | Critical Rule |
| :--- | :--- | :--- |
| **Property Template** | `SerialNumber` (`String`, Single, **`Read/Write`**) | Reuse existing Object Store template if already present |
| **Isolated Target Class** | `VendorContract` *(or `NationalIDDocument`)* | Never subscribe to system `Document` root in tests |
| **Compile Dependencies** | `Jace.jar` *(see [FileNet Libraries →](#topic-287))* | **Export ONLY your `.class` package** — never bundle `Jace.jar` in JAR! |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Eclipse Jace Build Path &amp; JAR Export</summary>

1. Add `Jace.jar` (and `log4j-1.2.17.jar` if used) to Eclipse **Build Path → Libraries**.

![Eclipse Build Path showing Jace.jar attached cleanly](/images/ecm/lab09-eclipse-libraries-jace.webp)

2. Compile cleanly and **Export → Java → JAR file** checking **ONLY** your handler's compiled package (`SerialNumberHandler.jar`).

![Eclipse JAR Export wizard selecting compiled handler class without Jace.jar](/images/ecm/lab09-eclipse-jar-export.webp)

</details>

---

## 2. Java Event Action Code (`SerialNumberHandler.java`)

The original Lab 9 code (`OG`) renders by default — click **`Improved`** in the code header for the concise thread-safe version:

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
- `Factory.Document.fetchInstance(...)`: Loads the triggering document by `event.get_SourceObjectId()`.
- `if (existing != null && !existing.isEmpty()) return;`: Skips saving if `SerialNumber` is already set so duplicate triggers never overwrite it.
- `props.putValue("SerialNumber", serial)`: Sets the generated serial value before saving.
- `doc.save(RefreshMode.NO_REFRESH)`: Saves cleanly inside an async background event without an extra round-trip read.

---

## 3. Event Action, Subscription & Live Verification Spec

| ACCE Object | Required Settings | Watch-Out |
| :--- | :--- | :--- |
| **Event Action** | Action Type: **`Event Action`** → Type: **`Class`** → FQCN: `com.training.events.SerialNumberHandler` *(or `com.enterprise.filenet.events.SerialNumberHandler` for Improved)* | Upload JAR inline via **Configure Code Module → Load from file** |
| **Subscription** | Triggers: **`Creation Event` ONLY** • **`Enable`** Checked • **`Include subclasses`** Unchecked • **`Run synchronously`** Unchecked *(Async)* | **Never** select `Update Event` or `doc.save()` triggers an infinite loop! |
| **ICN Live Check** | Leave `SerialNumber` blank → **Add** → wait 1–2s → refresh **Properties** | Timestamp serial appears automatically |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Event Action, Subscription &amp; ICN Verification</summary>

1. In **ACCE → Events, Actions, Processes → Event Actions → New**, select **Class**, type FQCN, and upload `SerialNumberHandler.jar` via **Configure Code Module**.

![ACCE New Event Action setting Event Action type and Java Class handler FQCN](/images/ecm/lab09-acce-event-action-type.webp)

![Uploading SerialNumberHandler.jar inline via Configure Code Module](/images/ecm/lab09-code-module-upload.webp)

2. Open target **Document Class → `Subscriptions` → New**: check **`Creation Event` ONLY**, select the Event Action, leave **`Include subclasses`** and **`Run synchronously`** unchecked, and Finish.

![Subscription Triggers configured strictly for Creation Event](/images/ecm/lab09-subscription-triggers.webp)

![Subscription execution options with async execution and Include subclasses unchecked](/images/ecm/lab09-subscription-async-options.webp)

3. In **ICN Add Document**, leave `Serial Number` blank (`BEFORE`) and click **Add**, then refresh **Properties** after 1–2 seconds (`AFTER`).

![ICN Add Document modal BEFORE upload with SerialNumber field intentionally blank](/images/ecm/lab09-navigator-serialnumber-blank.webp)

![ICN document properties AFTER creation showing auto-generated SerialNumber](/images/ecm/lab09-navigator-serialnumber-filled.webp)

</details>

Next: [Lab 10: Closure Date Calculation & Property Protection →](#topic-300)

---
id: topic-136
slug: static-vs-shared-library
topicNumber: 137
title: "Static vs Shared Libraries: Compare, Create, and Reference"
part: 'Part 5: ACE & MQ'
sectionNumber: 2
sectionTitle: 'ACE Toolkit, Applications, Libraries & Policies'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Compare Static vs. Shared Libraries, create and link libraries to Applications, and follow deploy order and Broker Schema rules."
object: "Library"
action: "Compare, Create & Reference"
commandName: "Static & Shared Libraries"
synonyms:
  - "static library vs shared library"
  - "ace library types"
  - "shared library deployment"
  - "reuse esql schema"
  - "manage library references"
  - "reference shared library"
  - "included libraries"
  - "new library ace"
---
# Static vs Shared Libraries: Compare, Create, and Reference
A **Library** holds reusable assets — XML/JSON schemas, ESQL modules, subflows, or maps — shared across flows or Applications. ACE provides **Static Libraries** and **Shared Libraries**.

![Diagram comparing how Static Libraries copy into each App BAR vs how Shared Libraries deploy once to the server](/images/ace/diagram-static-vs-shared-library.svg)

---

## Static vs. Shared Library Comparison

| Feature | Static Library | Shared Library |
| :--- | :--- | :--- |
| **Where it lives at runtime** | Copied inside **each** App's BAR file | Deployed **once** directly to the Integration Server |
| **When you change 1 file** | Must rebuild and redeploy **every** App that uses it | Redeploy **only** the Shared Library; all Apps pick up the change immediately |
| **App version independence** | App A can stay on v1 while App B upgrades to v2 | All referencing Apps see the single deployed version |
| **Can hold a `.msgflow`?** | No (only subflows, schemas, maps, ESQL, Java) | No (only subflows, schemas, maps, ESQL, Java) |
| **Cross-references** | Static cannot reference Shared | Shared cannot reference Static |

- Choose a **Shared Library** when 2+ apps share company schemas (such as a common error subflow or enterprise XSD) and should receive updates from one deployment.
- Choose a **Static Library** when an application needs its own locked snapshot of helper files isolated from other teams' updates.

![New Library wizard showing Shared library and Static library radio options](/images/ace/toolkit-new-library-static-vs-shared.png)

---

## Create and Reference a Library

![Toolkit Quick Start options to create an Application or Shared Library](/images/ace/toolkit-quickstart-app-shared-lib.png)

1. Right-click empty space in **Application Development** -> **New -> Library...**, enter `<LibraryName>`, choose **Shared library** or **Static library**, and click **Finish**.
2. Right-click your Application (`<ApplicationName>`) -> **Manage Library References...**, check `<LibraryName>`, and click **OK**.

Your linked library appears under **Included Libraries** inside the Application:

![Application tree showing a linked library under Included Libraries](/images/ace/toolkit-included-libraries.png)

---

## Runtime Deployment Order & Schema Rules

![Integration Explorer runtime view showing Shared libraries deployed alongside Applications](/images/ace/runtime-static-vs-shared-libraries.png)

- **Shared Library deploy order:** Deploy the **Shared Library first** to the Integration Server, then deploy the Application (or include both in the same BAR file). Missing Shared Libraries cause `BIP4395E` on deploy.
- **Static Library:** Automatically bundled inside each Application's BAR file with no separate deploy step.

> [!WARNING]
> If you place a **subflow** inside a **Shared Library**, it **must** reside in a named Broker Schema (`<SchemaName>`), not the `(default)` schema — otherwise referencing apps cannot invoke it.

---

**Next:** [Subflows (.subflow): Reusable Flow Blocks →](#topic-138)

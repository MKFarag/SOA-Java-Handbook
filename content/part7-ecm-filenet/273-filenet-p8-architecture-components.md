---
id: topic-273
slug: filenet-p8-architecture-components
topicNumber: 273
title: FileNet P8 Architecture & Components
part: 'Part 7: ECM & FileNet'
sectionNumber: 1
sectionTitle: ECM & FileNet Foundations
versionBadge: FileNet P8 5.7
difficulty: Beginner
readingTime: 5 min read
shortDescription: >-
  Walk through the five runtime layers of IBM FileNet P8 — from IBM Content
  Navigator and ACCE down to Content Platform Engine, GCD, Object Store DB, and Storage Areas.
prerequisites:
  - 'What Is ECM & Document Lifecycle'
object: FileNet P8 Platform
action: Trace Architecture
commandName: Content Platform Engine
synonyms:
  - CPE
  - Global Configuration Database
  - GCD
  - Object Store DB
  - Content Search Services
  - CSS
---

# FileNet P8 Architecture & Components

Before creating classes or deploying Java Event Actions, you need a mental map of **where things actually run** in IBM FileNet P8. Almost every error you encounter later points directly to one of these five layers.

![FileNet P8 5-Layer Architecture](/images/ecm/diagram-filenet-architecture.svg)

---

## The 5 FileNet P8 Layers Explained

| Layer | Component | What It Does | Real-World Role |
| :--- | :--- | :--- | :--- |
| **1. Client Layer** | **IBM Content Navigator (ICN)** & **ACCE** | Browser-based UIs for business users and administrators | Users upload/search in ICN; admins build schema and deploy JARs in ACCE |
| **2. API / Service Layer** | **CE Java API (`Jace.jar`)** & EJB / Web Services | Programmatic protocol translating client calls to CPE operations | Your Event Actions, Spring/Java microservices, and batch importers talk through `Jace.jar` |
| **3. Core Engine** | **Content Platform Engine (CPE)** | Enforces security, executes SearchSQL, runs Event Actions, writes storage | Runs inside WebSphere / Liberty JVM; handles every read/write transaction |
| **4. Data Layer** | **GCD** + **Object Store DB** | Relational databases (`DB2`, `Oracle`, `SQL Server`, or `PostgreSQL`) | `GCD` holds domain-wide catalog; each Object Store DB holds classes, properties, and ACLs |
| **5. Storage Layer** | **Storage Areas** + **CSS (Content Search Services)** | Stores binary file content + full-text inverted indexes | Fast disk/cloud storage for PDFs plus optional full-text CBR keyword index |

---

## Domain vs. GCD vs. Object Store

Beginners frequently confuse **Domain**, **GCD**, and **Object Store**. Keep them strictly separated:

- **P8 Domain:** The top-level administrative boundary (for example, `EnterpriseDomain`). A domain holds configuration, add-ons, and one or more Object Stores.
- **Global Configuration Database (`GCD`):** A single relational database belonging to the **Domain**. It knows which Object Stores exist, where Storage Areas point, and what LDAP directory authenticates users. It does **not** hold your business documents.
- **Object Store (`OS`):** An isolated logical repository (database + storage areas) containing Document Classes, Folders, Properties, Choice Lists, Subscriptions, and Documents. Large organizations sometimes split HR and Finance into separate Object Stores inside one Domain.

> [!NOTE]
> An admin can create **different ICN Desktops** pointing to the **exact same Object Store** (see [Lab 8](#topic-298)). Creating a new Desktop changes UI menus and theme colors — it does **not** create a separate Object Store or database.

---

## Full-Text Search (CSS / CBR) vs. Metadata Queries

Content Platform Engine queries metadata in SQL out of the box, while **IBM Content Search Services (CSS)** enables **Content-Based Retrieval (CBR)** inside file text:

- **Metadata search:** Fast relational SQL lookup on properties (`WHERE VendorName = 'Acme'`). Works automatically without CSS.
- **CBR / Full-text search:** Enabled per class/property (`CBR Enabled = True`). CSS extracts text from uploaded PDFs, Word docs, and emails so SearchSQL can use `CONTAINS(d.*, '"payment overdue"')` via `INNER JOIN ContentSearch`.

---

## Key Runtime Takeaway

Because **Content Platform Engine (CPE)** runs custom **Event Action Handlers** inside its own JVM:
1. CPE already ships `Jace.jar` inside its runtime classpath — you compile against `Jace.jar`, **never** bundle it inside your Code Module JAR.
2. Folder paths inside CPE belong to the Object Store (`'/Finance/Payable'`), not the ICN desktop repository display label.

Next, learn exact differences between the two web consoles you will use across all labs in [ACCE vs. ICN Environment Reference →](#topic-274).

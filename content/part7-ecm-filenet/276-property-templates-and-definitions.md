---
id: topic-276
slug: property-templates-and-definitions
topicNumber: 276
title: Property Templates & Property Definitions
part: 'Part 7: ECM & FileNet'
sectionNumber: 2
sectionTitle: Data Design & Content Modeling
versionBadge: FileNet P8 5.7
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Master FileNet's two-step metadata model: reusable Property Templates at the
  Object Store level vs. class-level Property Definitions and settability.
prerequisites:
  - 'Object Stores & Document Classes'
object: Property Definition
action: Configure Metadata
commandName: Data Design > Property Templates
synonyms:
  - Property Template
  - Property Definition
  - Settability
  - Read Only
  - Modification Access Required
---

# Property Templates & Property Definitions

One of the first surprises for new FileNet developers is creating a **Property Template**, checking IBM Content Navigator, and seeing **nothing appear on the upload form**.

That happens because FileNet separates metadata into **two layers**:

| Concept | Scope | What It Defines | Reused Across Classes? |
| :--- | :--- | :--- | :--- |
| **Property Template** | Object Store (`Data Design > Property Templates`) | Identity & shape: **Display Name**, **Symbolic Name**, **Data Type** (`String`, `Integer32`, `Float64`, `Boolean`, `DateTime`), **Cardinality** (`Single` / `List`), max length, optional Choice List | **Yes** — define once, attach to many classes |
| **Property Definition** | Single Document Class (`Properties` tab of a Class) | Behavior **on that class**: Required vs Optional, Default Value, Min/Max validation, **Settability**, **Modification Access Required**, Class-level Choice List | **No** — tailors rules per Document Class |

---

## Why Two Layers?

Suppose `ReferenceCode` (`String`, max 64 chars) is optional on `DraftMemo`, **required** on `VendorInvoice`, and **Read Only** (auto-populated by Java) on `AuditReceipt`.

You create **one** `ReferenceCode` Property Template at the Object Store level, then attach it to each class with different Property Definition rules. That keeps your Symbolic Name (`ReferenceCode`) 100% consistent for SearchSQL queries across all classes!

---

## Core Data Types & ACCE Quirks

| FileNet Data Type | Java API Type | SearchSQL Literal Format | ACCE Input Quirk |
| :--- | :--- | :--- | :--- |
| `String` | `String` | `'Pending'` | Filter-as-you-type box: **click the dropdown item** (`Tab` fails!) |
| `Integer32` | `Integer` | `5` (no quotes) | Supports `Min` / `Max` integer bounds (`>= 1`) |
| `Float64` | `Double` | `1250.50` | Watch `Number` vs `String` in BRDs (for example, `StaffNo` with leading zeros) |
| `Boolean` | `Boolean` | `TRUE` / `FALSE` | Stores two-state flags (`IsArchived`) |
| `DateTime` | `java.util.Date` | `2026-11-13T00:00:00.000` (UTC, **unquoted**) | Type `Date Time` **with a space** in ACCE Data Type autocomplete |

> [!WARNING]
> **Identifiers Are Strings, Not Numbers:** Never store Phone Numbers, National IDs, Account Numbers, or `StaffNo` (`0099` vs `9999`) as `Integer32` if leading zeros matter or values exceed 32-bit signed max (`2,147,483,647`). Use `String`!

---

## Settability vs. Modification Access Required

When an **Event Action** computes a property automatically (such as `SerialNumber` or `ClosureDate` in [Lab 10](#topic-300)), you must protect that field from casual user edits without breaking your own Java handler:

| Property Definition Setting | Who Can Change the Value? | Effect on Java Event Action `doc.save()` |
| :--- | :--- | :--- |
| `Settability = Read/Write` (Default) | Any user with `Modify all properties` permission | Allowed |
| `Settability = Read Only` | Nobody after initial creation (system-enforced) | **BLOCKS Event Action handlers** if running after creation! |
| `Settability = Read/Write` + `Modification Access Required = Modify all properties` *(or custom privilege)* | Only users holding that explicit privilege (plus `#CREATOR-OWNER` if default instance security grants Full Control to creator!) | Event Action succeeds; normal Viewers / restricted Editors cannot alter the value |

> [!TIP]
> Look closely at that last row: if you want a field **locked even from the uploader**, setting `Settability = Read Only` breaks async `doc.save()` handlers unless set at creation synchronously, whereas `Modification Access Required` combined with tuned `Default Instance Security` gives precise control.

Next, constrain free-text typos using [Choice Lists & Controlled Metadata →](#topic-277).

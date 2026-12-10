---
id: topic-277
slug: choice-lists-controlled-metadata
topicNumber: 277
title: Choice Lists & Controlled Metadata
part: 'Part 7: ECM & FileNet'
sectionNumber: 2
sectionTitle: Data Design & Content Modeling
versionBadge: FileNet P8 5.7
difficulty: Beginner
readingTime: 3 min read
shortDescription: >-
  Replace typo-prone free text with FileNet Choice Lists, distinguish Stored Values
  from Display Names, and attach Choice Lists after a property already exists.
prerequisites:
  - 'Property Templates & Property Definitions'
object: Choice List
action: Constrain Values
commandName: Data Design > Choice Lists
synonyms:
  - Choice List
  - Assign choice list
  - controlled vocabulary
  - display value vs stored value
---

# Choice Lists & Controlled Metadata

Free-text fields corrupt enterprise data fast. One clerk types `"FIN"`, another writes `"Finance"`, and another types `"fin."` — immediately breaking SearchSQL reports and Event Action routing.

A **Choice List** turns any `String` or `Integer32` metadata property into a validated dropdown menu in IBM Content Navigator.

---

## Display Name vs. Stored Value

Every item inside a FileNet Choice List has **two fields**:

| Field | Visible to User? | Stored in Database? | Best Practice Example |
| :--- | :--- | :--- | :--- |
| **Display Name** | Yes (shown in ICN dropdowns) | No (translated at UI level) | `Finance Department` or `ACH-Transfer` |
| **Value** *(Stored Value)* | No (hidden unless matched) | Yes (queried in SearchSQL & Java API) | `DP0002` or `ACH-Transfer` |

```sql
-- SearchSQL always queries the STORED VALUE, never the localized display label:
SELECT This, DocumentTitle FROM PayableDocument WHERE Department = 'DP0002'
```

> [!TIP]
> Storing compact stable codes (`DP0001`, `ACTIVE`) while displaying human-friendly text (`Finance Department`, `Active Contract`) means you can rename UI labels later without breaking existing SearchSQL queries or historical documents!

---

## Attaching a Choice List: Template vs. Definition

Where should you attach a Choice List?

1. **Before attaching the property to classes:** Set **Choice List** directly on the **Property Template** (`Data Design > Property Templates`). Every class that adds the template gets the dropdown automatically.
2. **After the property already exists on a class:** Open the **Document Class -> `Properties` tab -> click the Property Definition -> `More` tab -> `Assign choice list`**. You can also remove or swap a choice list cleanly here without recreating the property or losing existing document values.

---

## Real ICN Choice List Trap to Watch For

> [!CAUTION]
> **Always Click the Dropdown Item in ICN:** In IBM Content Navigator's properties pane, typing part of a choice value into a Choice List input and pressing **`Tab`** can visually display the value on screen while **failing to persist cleanly on Save** in certain ICN versions. Always click the exact item from the dropdown menu, click **Save**, then close and reopen **Properties** to confirm persistence.

Look at real-world Choice List creation and post-assignment step-by-step in [Lab 2: Class Hierarchy, Inheritance & Choice Lists →](#topic-292). Next, learn how folders, version lifecycles, and Entry Templates tie everything together in [Taxonomy, Folders, Versioning & Entry Templates →](#topic-278).

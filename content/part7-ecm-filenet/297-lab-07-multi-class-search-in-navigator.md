---
id: topic-297
slug: lab-07-multi-class-search-in-navigator
topicNumber: 297
title: 'Lab 7: Multi-Class Search in Navigator'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 07
difficulty: Intermediate
readingTime: 5 min read
shortDescription: >-
  Combine NationalIDDocument and VendorInvoice in ICN Multi-Class Search, expose the
  Class column and Include All Properties, save as Only Me, then Edit and Re-Run.
prerequisites:
  - 'Lab 6: Reusable ICN Search Templates'
  - 'ICN Search Templates & Multi-Class Search'
object: Multi-Class Search
action: Combine Independent Classes
commandName: Search in multiple classes
synonyms:
  - Lab 7 FileNet
  - Search in multiple classes
  - Include all properties
  - Class column in Results Display
  - Share search with Only me
---

# Lab 7: Multi-Class Search in Navigator

**Goal:** Combine two independent Document Classes — **`NationalIDDocument`** (Lab 1) and **`VendorInvoice`** (Lab 2 child beneath `FinanceDocument`) — inside a single **Multi-Class Search**, display the **`Class`** column, explore **`Include all properties`**, save the template as **Only me**, then reopen via **Recent Searches → Edit → Re-run**.

---

## Step 1: Enable `Search in multiple classes` & Pick Leaf Classes

1. Open **ICN → New Search**, click the `Class` picker, and check **`Search in multiple classes`**.
2. Notice enabling multi-class search replaces the single selector with dual **`Available Classes` / `Selected Classes`** lists and **hides `Include subclasses`**!

> [!CAUTION]
> **Pick `Vendor Invoice` Under `Finance Document`:** Because `Include subclasses` disappears in multi-class mode, selecting parent `FinanceDocument` alone returns **0 `VendorInvoice` rows**. Expand `FinanceDocument` and add **`Vendor Invoice`** explicitly alongside **`National ID Document`**!

![Multi-class picker with dual Available/Selected lists and hidden Include subclasses](/images/ecm/lab07-multi-class-picker.webp)

![Both NationalIDDocument and VendorInvoice selected in multi-class search](/images/ecm/lab07-both-classes-selected.webp)

---

## Step 2: Query Common Property & Expose `Class` Column

1. Filter using a shared system property (`Document Title Starts With` prefix matching your test documents) and click **Search** — results span both `NationalIDDocument` and `VendorInvoice`.
2. Open **`Results Display`** and add **`Class`** to **Selected** so every row clearly distinguishes `Vendor Invoice` vs `National ID Document`:

![Results Display displaying Class column distinguishing document types](/images/ecm/lab07-results-class-column.webp)

---

## Step 3: Enable `Include all properties` & Test Class-Specific Filtering

1. Notice by default the criteria dropdown shows **only shared base properties**. Reopen the **`Class`** picker and check **`Include all properties`**.

![Include all properties checkbox revealing class-specific filter fields](/images/ecm/lab07-include-all-properties.webp)

2. Pick a field unique to **`VendorInvoice`** (such as **`Invoice Status`** or **`Invoice Number`**) and click **Search**: even with both classes selected, documents lacking that property (`NationalIDDocument`) return `0` matches cleanly without errors:

![Class-specific Invoice property filter returning only VendorInvoice rows](/images/ecm/lab07-class-specific-results.webp)

---

## Step 4: Save (`Only me`), Reopen, Edit & Re-Run

1. Click **Save**, set **`Share search with`** to **`Only me`**, enter a template name, and confirm:

![Save Search dialog configuring Share search with — Only me](/images/ecm/lab07-save-share-only-me.webp)

2. Close the tab, reopen the template from **Recent Searches** to confirm the multi-class summary bar persists, click **Edit**, adjust criteria, and re-run to confirm live reusability:

![Reopened saved multi-class Search Template confirming summary bar persistence](/images/ecm/lab07-reopened-template.webp)

![Edited multi-class Search Template re-executed with updated criteria](/images/ecm/lab07-edit-rerun-results.webp)

Next, build a dedicated branded ICN workspace portal without writing Java code in [Lab 8: ICN Repository, Desktop & Theme →](#topic-298).

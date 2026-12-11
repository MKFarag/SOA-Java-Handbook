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
readingTime: 4 min read
shortDescription: >-
  Spec blueprint for ICN Multi-Class Search across NationalIDDocument and VendorInvoice,
  Class display column, Include all properties filtering, Share: Only me, and Edit/Re-run.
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

> [!NOTE]
> **Requirement Brief:** Combine **`NationalIDDocument`** (Lab 1) and **`VendorInvoice`** (Lab 2 child under `FinanceDocument`) inside one **Multi-Class Search**, display a **`Class`** column in results, verify **`Include all properties`** filtering, save with **`Share search with = Only me`**, then reopen, edit, and re-run.

---

## 1. Multi-Class Search Specification

| Option | Configured Value | Why It Matters |
| :--- | :--- | :--- |
| **`Search in multiple classes`** | Checked (`Enabled`) | Switches picker to dual `Available / Selected` lists |
| **Selected Leaf Classes** | **`National ID Document`** + **`Vendor Invoice`** *(expand `Finance Document`)* | Multi-class mode **hides `Include subclasses`** — selecting only parent `Finance Document` returns `0` invoices |
| **Results Display Column** | Add **`Class`** *(alongside `DocumentTitle`)* | Lets users distinguish Invoices from National IDs in the same table |
| **Shared Search Run** | `DocumentTitle Starts With <prefix>` | Returns rows spanning **both** classes cleanly |
| **`Include all properties`** | Checked (Exercise 3) | Exposes class-specific properties (`InvoiceStatus`, `InvoiceNumber`) — docs lacking that property return `0` matches cleanly without errors |
| **Save Sharing Scope** | **`Only me`** (`Share search with`) | Saves private multi-class template under **Recent Searches** |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Multi-Class Picker, Class Column &amp; Include All Properties</summary>

1. Open **ICN → New Search** → click `Class` → check **`Search in multiple classes`** (notice `Include subclasses` disappears!).
2. Select **`National ID Document`**, expand `Finance Document`, and also select **`Vendor Invoice`**, then click **OK**.

![Multi-class picker with dual Available/Selected lists and hidden Include subclasses](/images/ecm/lab07-multi-class-picker.webp)

![Both NationalIDDocument and VendorInvoice selected in multi-class search](/images/ecm/lab07-both-classes-selected.webp)

3. Add shared filter `Document Title Starts With <prefix>`, run Search, then open **`Results Display`** and add **`Class`** to Selected columns.

![Results Display displaying Class column distinguishing document types](/images/ecm/lab07-results-class-column.webp)

4. Reopen the Class picker, check **`Include all properties`**, and test filtering on a `VendorInvoice`-only field (`InvoiceNumber` / `InvoiceStatus`) — confirm only `VendorInvoice` rows return (`0` false errors on `NationalIDDocument`).

![Include all properties checkbox revealing class-specific filter fields](/images/ecm/lab07-include-all-properties.webp)

![Class-specific Invoice property filter returning only VendorInvoice rows](/images/ecm/lab07-class-specific-results.webp)

</details>

---

## 2. Save, Reopen & Edit Verification

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Save as Only Me, Recent Searches &amp; Edit/Re-Run</summary>

1. Click **Save**, pick **`Share search with — Only me`**, name your multi-class template, and save.

![Save Search dialog configuring Share search with — Only me](/images/ecm/lab07-save-share-only-me.webp)

2. Close tab, reopen template from **Recent Searches**, verify both classes remain listed in the summary bar, then click **Edit**, adjust criteria, and re-run Search.

![Reopened saved multi-class Search Template confirming summary bar persistence](/images/ecm/lab07-reopened-template.webp)

![Edited multi-class Search Template re-executed with updated criteria](/images/ecm/lab07-edit-rerun-results.webp)

</details>

Next: [Lab 8: ICN Repository, Desktop & Theme →](#topic-298)

---
id: topic-291
slug: lab-01-document-class-properties-and-upload
topicNumber: 291
title: 'Lab 1: Document Class, Properties & Upload'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
sectionDescription: >-
  Follow streamlined, step-by-step FileNet P8 lab guides with annotated
  screenshots, pitfall warnings, and verified Java / SearchSQL code.
versionBadge: Lab 01
difficulty: Beginner
readingTime: 6 min read
shortDescription: >-
  Create NationalIDDocument in ACCE, attach 4 typed properties (CustomerName,
  NationalIdNumber, DateOfBirth, ExpiryDate), upload/preview a PDF in ICN, and search it.
prerequisites:
  - 'ACCE vs. ICN Environment Reference'
  - 'Property Templates & Property Definitions'
object: NationalIDDocument
action: Create Class & Upload
commandName: Data Design > Classes > Document
synonyms:
  - Lab 1 FileNet
  - NationalIDDocument
  - FNRAC1004E
  - Property Template autocomplete
---

# Lab 1: Document Class, Properties & Upload

**Goal:** Build a custom Document Class (`NationalIDDocument`) with four typed metadata properties (`CustomerName`, `NationalIdNumber`, `DateOfBirth`, `ExpiryDate`), attach them as Property Definitions, upload and preview a sample PDF in IBM Content Navigator, and locate the document using custom property search.

> [!NOTE]
> **Concepts covered before this lab:** Make sure you understand [Display vs. Symbolic Names](#topic-274) and [Property Templates vs. Definitions](#topic-276). If you are sharing a classroom sandbox Object Store, prefix your class/property Display and Symbolic names (for example, `S01_NationalIDDocument`).

---

## Step 1: Create `NationalIDDocument` Class in ACCE

1. Open **ACCE** → expand your **Object Store** → **Data Design** → **Classes** → **Document**.
2. Right-click **Document** → **New Class**.

![ACCE New Class context menu under Document](/images/ecm/lab01-new-class-menu.webp)

3. Set **Display Name** to `National ID Document` (Symbolic Name auto-fills cleanly as `NationalIDDocument` after pressing `Tab`), click **Next** through defaults, review the Summary page, and click **Finish**.

![New Document Class wizard inputs](/images/ecm/lab01-new-class-wizard.webp)

---

## Step 2: Create 4 Property Templates & Attach Them

Under **Data Design > Property Templates → New**, create four single-value Property Templates matching these exact Data Types:

| Display Name | Symbolic Name | Data Type | Cardinality |
| :--- | :--- | :--- | :--- |
| `Customer Name` | `CustomerName` | `String` | Single |
| `National ID Number` | `NationalIdNumber` | `String` | Single |
| `Date of Birth` | `DateOfBirth` | `Date Time` | Single |
| `Expiry Date` | `ExpiryDate` | `Date Time` | Single |

> [!WARNING]
> **Data Type Autocomplete Trap:** ACCE's Data Type box filters as you type (`String`, or **`Date Time` with a space** — typing `DateTime` without a space fails to match!). Typing the type name and pressing **`Tab`** without clicking the popup suggestion leaves the field invalid. Always **click the matching suggestion item directly**.

![ACCE Property Template Data Type dropdown click requirement](/images/ecm/lab01-datatype-autocomplete.webp)

Remember FileNet's two-step rule: **Property Templates do NOT appear on forms until attached as Property Definitions**:
1. Open **Data Design > Classes > Document > `NationalIDDocument`**.
2. Open the **`Property Definitions`** tab → click **Add**.
3. Check all four templates (`CustomerName`, `NationalIdNumber`, `DateOfBirth`, `ExpiryDate`) → **OK** → **Save**.

![Property Definitions tab showing all four custom fields attached](/images/ecm/lab01-property-definitions.webp)

---

## Step 3: Upload a Sample PDF & Verify Persistence in ICN

1. Refresh **IBM Content Navigator (ICN)** so it picks up the newly saved schema.
2. Open **Browse** → open your folder → click **Add Document**.
3. Click **Choose Files** (`With Content`) to attach a real sample PDF file, switch Class to **`National ID Document`**, fill `Document Title`, `Customer Name`, `National ID Number`, `Date of Birth`, and `Expiry Date`, then click **Add**.

![ICN Add Document modal showing National ID Document form fields](/images/ecm/lab01-icn-add-document.webp)

> [!CAUTION]
> **Avoid `FNRAC1004E`:** Attempting to save content-bearing uploads with no binary file attached triggers `FNRAC1004E`. Always attach a sample `.pdf` or `.txt` file.

4. Re-open **Properties** on the uploaded document and verify all four saved values rendered properly.

![ICN saved document properties confirming persisted values](/images/ecm/lab01-icn-properties-saved.webp)

---

## Step 4: Preview the PDF & Verify Custom Property Search

1. Double-click (or click **Open**) on your document to confirm ICN's inline PDF viewer renders the binary file cleanly alongside metadata:

![ICN inline PDF viewer rendering the uploaded National ID sample file](/images/ecm/lab01-pdf-preview.webp)

2. Open **Search → New Search**, select **`National ID Document`**, add criterion `National ID Number Equals <your-test-value>`, and click **Search** to prove your custom field is immediately queryable:

![ICN custom property search locating the uploaded National ID Document](/images/ecm/lab01-icn-search.webp)

---

## Quick Verification Checklist

- [ ] `NationalIDDocument` sits directly under `Document` in ACCE.
- [ ] All 4 fields (`CustomerName`, `NationalIdNumber`, `DateOfBirth`, `ExpiryDate`) appear under **Property Definitions**.
- [ ] PDF uploads cleanly (zero `FNRAC1004E`), previews inline, persists properties, and returns via custom search.

Next, learn how parent-child inheritance eliminates duplicating shared properties in [Lab 2: Class Hierarchy, Inheritance & Choice Lists →](#topic-292).

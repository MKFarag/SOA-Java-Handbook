---
id: topic-291
slug: lab-01-document-class-properties-and-upload
topicNumber: 291
title: 'Lab 1: Document Class, Properties & Upload'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
sectionDescription: >-
  Spec-first implementation blueprints for Labs 1–10 with copy-ready tables, Choice
  List cards, compiler-checked code, and collapsible step-by-step screenshot guides.
versionBadge: Lab 01
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Build NationalIDDocument in ACCE with 4 typed metadata fields (CustomerName,
  NationalIdNumber, DateOfBirth, ExpiryDate), then upload, preview, and search a PDF in ICN.
prerequisites:
  - 'ACCE vs. ICN Environment Reference'
  - 'Property Templates & Property Definitions'
object: NationalIDDocument
action: Build & Upload Class
commandName: Data Design > Classes > Document
synonyms:
  - Lab 1 FileNet
  - NationalIDDocument
  - FNRAC1004E
  - Property Template autocomplete
---

# Lab 1: Document Class, Properties & Upload

> [!NOTE]
> **Requirement Brief:** Create a standalone Document Class (`NationalIDDocument`), define 4 metadata properties (`String` and `Date Time`), attach them to the class, upload and preview a sample PDF in ICN, and verify searching by `NationalIdNumber`.  
> *Shared-lab tip: Add your personal prefix (e.g. `S05_`) before Display and Symbolic names.*

---

## 1. Property Templates (4)

| # | Symbolic Name | Display Name | Data Type | Cardinality | Required | Used In |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **1** | `CustomerName` | Customer Name | `String` | Single | — | `NationalIDDocument` |
| **2** | `NationalIdNumber` | National ID Number | `String` | Single | — | `NationalIDDocument` |
| **3** | `DateOfBirth` | Date of Birth | `Date Time` *(with space)* | Single | — | `NationalIDDocument` |
| **4** | `ExpiryDate` | Expiry Date | `Date Time` *(with space)* | Single | — | `NationalIDDocument` |

> [!WARNING]
> **ACCE Autocomplete Quirk:** In Data Type, type `String` or `Date Time` (with a space — `DateTime` without a space fails) and **click the dropdown popup suggestion** rather than pressing `Tab`.

---

## 2. Document Class: `NationalIDDocument`

- **Parent Class:** `Document` *(Base System Class)*
- **Symbolic Name:** `NationalIDDocument` • **Display Name:** `National ID Document`

| Property | Required | Notes |
| :--- | :---: | :--- |
| `CustomerName` | — | Direct property |
| `NationalIdNumber` | — | Direct property (used in Step 3 Search test) |
| `DateOfBirth` | — | Direct `Date Time` property |
| `ExpiryDate` | — | Direct `Date Time` property |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — ACCE Class &amp; Property Templates</summary>

1. Open **ACCE** → expand **Object Store** → **Data Design** → **Classes** → right-click **Document** → **New Class**.

![ACCE New Class context menu under Document](/images/ecm/lab01-new-class-menu.webp)

2. Set **Display Name** to `National ID Document` (`Symbolic Name` auto-fills `NationalIDDocument`), click **Next** through defaults, and click **Finish**.

![New Document Class wizard inputs](/images/ecm/lab01-new-class-wizard.webp)

3. Go to **Data Design > Property Templates → New** and create all 4 templates from Section 1 (click the suggestion in **Data Type** each time!).

![ACCE Property Template Data Type dropdown click requirement](/images/ecm/lab01-datatype-autocomplete.webp)

4. Open **`NationalIDDocument` → `Property Definitions` tab → Add** → check all 4 properties → **OK** → **Save**.

![Property Definitions tab showing all four custom fields attached](/images/ecm/lab01-property-definitions.webp)

</details>

---

## 3. ICN Upload, Preview & Search Acceptance Check

| Check | Target Action in ICN | Expected Verified Result | Watch-Out |
| :---: | :--- | :--- | :--- |
| **1** | **Add Document** (`National ID Document`) + attach PDF + fill 4 fields | Saves cleanly (`0` errors) | Empty file throws `FNRAC1004E` |
| **2** | Re-open **Properties** panel | All 4 saved values persist cleanly | Refresh ICN tab after ACCE schema edits |
| **3** | Double-click / **Open** document | Inline PDF viewer renders content | — |
| **4** | **Search → `National ID Document`** (`National ID Number Equals ...`) | Uploaded document returned | — |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — ICN Upload, PDF Preview &amp; Search</summary>

1. Refresh **ICN** → open **Browse** → target folder → click **Add Document**.
2. Click **Choose Files** (`With Content`), pick a sample PDF, switch Class to **`National ID Document`**, fill metadata, and click **Add**.

![ICN Add Document modal showing National ID Document form fields](/images/ecm/lab01-icn-add-document.webp)

3. Right-click the document → **Properties** to confirm saved values persisted.

![ICN saved document properties confirming persisted values](/images/ecm/lab01-icn-properties-saved.webp)

4. Double-click the document to verify inline PDF rendering.

![ICN inline PDF viewer rendering the uploaded National ID sample file](/images/ecm/lab01-pdf-preview.webp)

5. Open **Search → New Search** → select **`National ID Document`** → filter on `National ID Number` → **Search**.

![ICN custom property search locating the uploaded National ID Document](/images/ecm/lab01-icn-search.webp)

</details>

Next: [Lab 2: Class Hierarchy, Inheritance & Choice Lists →](#topic-292)

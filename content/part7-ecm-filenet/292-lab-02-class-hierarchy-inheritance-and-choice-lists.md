---
id: topic-292
slug: lab-02-class-hierarchy-inheritance-and-choice-lists
topicNumber: 292
title: 'Lab 2: Class Hierarchy, Inheritance & Choice Lists'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 02
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Implement FinanceDocument -> VendorInvoice inheritance (6 Property Templates),
  post-assign an Invoice Status Choice List, and verify upload & search in ICN.
prerequisites:
  - 'Lab 1: Document Class, Properties & Upload'
  - 'Object Stores & Document Classes'
  - 'Choice Lists & Controlled Metadata'
object: Parent & Child Classes
action: Build Inheritance & Choice List
commandName: More > Assign choice list
synonyms:
  - Lab 2 FileNet
  - FinanceDocument
  - VendorInvoice
  - InvoiceStatusChoices
  - Is Inherited True
---

# Lab 2: Class Hierarchy, Inheritance & Choice Lists

> [!NOTE]
> **Requirement Brief:** Create parent class **`FinanceDocument`** with 2 shared properties and child subclass **`VendorInvoice`** with 4 invoice properties. Create **`InvoiceStatus`** as a plain `String` first, then attach **`InvoiceStatusChoices`** after property creation via **`More > Assign choice list`**.  
> *Shared-lab tip: Add your personal prefix (e.g. `S05_`) before Display and Symbolic names.*

---

## 1. Property Templates (6)

| # | Symbolic Name | Display Name | Data Type | Attached Class | Choice List at Template Creation |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | `DocumentReference` | Document Reference | `String` | `FinanceDocument` *(Parent)* | — |
| **2** | `DepartmentName` | Department Name | `String` | `FinanceDocument` *(Parent)* | — |
| **3** | `VendorName` | Vendor Name | `String` | `VendorInvoice` *(Child)* | — |
| **4** | `InvoiceNumber` | Invoice Number | `String` | `VendorInvoice` *(Child)* | — |
| **5** | `InvoiceDate` | Invoice Date | `Date Time` | `VendorInvoice` *(Child)* | — |
| **6** | `InvoiceStatus` | Invoice Status | `String` | `VendorInvoice` *(Child)* | *(None yet — assigned post-creation in Step 3!)* |

---

## 2. Class Hierarchy (`Document -> FinanceDocument -> VendorInvoice`)

### Parent Class: `FinanceDocument` *(Parent = `Document`)*

| Property | Required | Choice List |
| :--- | :---: | :--- |
| `DocumentReference` | — | — |
| `DepartmentName` | — | — |

### Subclass: `VendorInvoice` *(Parent = `FinanceDocument`)*

| Property | Required | Choice List *(Assigned via `More` Tab)* | Source |
| :--- | :---: | :--- | :--- |
| `DocumentReference (inherited)` | — | — | Inherited (`Is Inherited = True`) |
| `DepartmentName (inherited)` | — | — | Inherited (`Is Inherited = True`) |
| `VendorName` | — | — | Direct |
| `InvoiceNumber` | — | — | Direct |
| `InvoiceDate` | — | — | Direct (`Date Time`) |
| `InvoiceStatus` | — | `InvoiceStatusChoices` | Direct |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Parent/Child Classes &amp; Inheritance Check</summary>

1. In ACCE **Data Design > Classes**, right-click **`Document`** → **New Class** → create **`Finance Document`** (`FinanceDocument`).
2. Right-click **`FinanceDocument`** *(NOT `Document`)* → **New Class** → create **`Vendor Invoice`** (`VendorInvoice`).

![Class tree displaying parent FinanceDocument and child VendorInvoice beneath Document](/images/ecm/lab02-class-hierarchy.webp)

3. Create all 6 Property Templates from Section 1 (`InvoiceDate` uses **`Date Time`** with a space; leave Choice List unset on `InvoiceStatus`).
4. Attach `DocumentReference` and `DepartmentName` to **`FinanceDocument`**; attach `VendorName`, `InvoiceNumber`, `InvoiceDate`, and `InvoiceStatus` to **`VendorInvoice`**.
5. On **`VendorInvoice > Property Definitions`**, tick **`Display inherited not including system properties`** to confirm the 2 parent fields show **`Is Inherited = True`**.

![Inherited properties marked Is Inherited = True on child VendorInvoice class](/images/ecm/lab02-inherited-properties.webp)

</details>

---

## 3. Choice List (1) — Post-Assigned

```choicelist
# InvoiceStatusChoices (String — Display Name & Value)
Pending
Under Review
Approved
Rejected
```

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Create &amp; Post-Assign Choice List</summary>

1. Go to **Data Design > Choice Lists → New Choice List** → name `InvoiceStatusChoices` (`String`) and add all 4 items above → **Save**.

![Choice List items showing Pending, Under Review, Approved, and Rejected](/images/ecm/lab02-choice-list-items.webp)

2. Open **`VendorInvoice > Property Definitions` → click `InvoiceStatus` → `More` tab → `Assign choice list`** → pick `InvoiceStatusChoices` → **Save** on the definition and class.

![Assigning a Choice List from the Property Definition More tab](/images/ecm/lab02-assign-choice-list.webp)

</details>

---

## 4. Upload & Search Verification (`INV-2026-001`)

- Upload a sample PDF under **`Vendor Invoice`**: `InvoiceNumber = INV-2026-001`, `InvoiceStatus = Pending`.
- Verify search dropdown shows 4 Choice List options, inline PDF renders, and reopening **Properties** confirms the saved Choice List value.

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Verify Invoice Upload, PDF Preview &amp; Search</summary>

1. Refresh ICN → **Add Document** → pick **`Vendor Invoice`**, fill `INV-2026-001`, pick `Pending` by **clicking** the Choice List dropdown, and click **Add**.
2. Open **ICN Search** → select **`Vendor Invoice`**, filter `InvoiceNumber Equals INV-2026-001` & `InvoiceStatus Equals Pending`, and run Search.

![ICN search dropdown populated by assigned Choice List](/images/ecm/lab02-icn-search-dropdown.webp)

3. Double-click result to confirm inline PDF rendering, then open **Properties** and click **Invoice Status** to verify the dropdown options persist.

![Sample invoice PDF rendering in ICN inline viewer](/images/ecm/lab02-invoice-pdf-preview.webp)

![Saved document properties confirming Choice List persistence in ICN](/images/ecm/lab02-icn-saved-dropdown.webp)

</details>

Next: [Lab 3: Document-Level Security (Viewer vs. Editor) →](#topic-293)

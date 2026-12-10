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
readingTime: 6 min read
shortDescription: >-
  Build FinanceDocument -> VendorInvoice with 6 Property Templates, verify Is Inherited = True,
  post-assign an Invoice Status Choice List, upload INV-2026-001, and search it.
prerequisites:
  - 'Lab 1: Document Class, Properties & Upload'
  - 'Object Stores & Document Classes'
  - 'Choice Lists & Controlled Metadata'
object: Parent & Child Classes
action: Inherit & Constrain
commandName: More > Assign choice list
synonyms:
  - Lab 2 FileNet
  - FinanceDocument subclass
  - VendorInvoice
  - Date Time space ACCE
  - Assign choice list
  - Is Inherited True
---

# Lab 2: Class Hierarchy, Inheritance & Choice Lists

**Goal:** Build a parent class **`FinanceDocument`** with shared metadata (`DocumentReference`, `DepartmentName`), subclass **`VendorInvoice`** beneath it with invoice-specific properties (`VendorName`, `InvoiceNumber`, `InvoiceDate`, `InvoiceStatus`), confirm **`Is Inherited = True`** on child properties, attach a 4-option Choice List **after** the property already exists, then upload and search a real invoice in ICN.

---

## Step 1: Build the Parent → Subclass Hierarchy

1. Under **Data Design > Classes > Document**, right-click **`Document`** → **New Class**: create **`Finance Document`** (`FinanceDocument`).
2. Right-click **`FinanceDocument`** *(NOT `Document`!)* → **New Class**: create child class **`Vendor Invoice`** (`VendorInvoice`).

![Class tree displaying parent FinanceDocument and child VendorInvoice beneath Document](/images/ecm/lab02-class-hierarchy.webp)

---

## Step 2: Create 6 Property Templates & Verify Inheritance

Under **Data Design > Property Templates**, create all **six** templates below *(leave Choice List unset on every template right now so Step 3 teaches post-creation assignment!)*:

| Display Name | Symbolic Name | Data Type | Attach To Class |
| :--- | :--- | :--- | :--- |
| `Document Reference` | `DocumentReference` | `String` | **`FinanceDocument`** *(Parent)* |
| `Department Name` | `DepartmentName` | `String` | **`FinanceDocument`** *(Parent)* |
| `Vendor Name` | `VendorName` | `String` | **`VendorInvoice`** *(Child)* |
| `Invoice Number` | `InvoiceNumber` | `String` | **`VendorInvoice`** *(Child)* |
| `Invoice Date` | `InvoiceDate` | `Date Time` | **`VendorInvoice`** *(Child)* |
| `Invoice Status` | `InvoiceStatus` | `String` | **`VendorInvoice`** *(Child)* |

> [!WARNING]
> **ACCE DateTime Space Quirk:** Typing `DateTime` without a space shows **no match** in ACCE Data Type autocomplete! Always type **`Date Time`** (with a space) for `InvoiceDate` and click the suggestion.

1. Open **`FinanceDocument > Property Definitions` → Add** → add `DocumentReference` & `DepartmentName` → **Save**.
2. Open **`VendorInvoice > Property Definitions` → Add** → add `VendorName`, `InvoiceNumber`, `InvoiceDate`, `InvoiceStatus` → **Save**.
3. Check **`Display inherited not including system properties`** on **`VendorInvoice > Property Definitions`**: confirm `DocumentReference` and `DepartmentName` appear with **`Is Inherited = True`** while the four invoice fields show as direct!

![Inherited properties marked Is Inherited = True on child VendorInvoice class](/images/ecm/lab02-inherited-properties.webp)

---

## Step 3: Create Choice List & Post-Assign It to `InvoiceStatus`

1. Go to **Data Design > Choice Lists** → **New Choice List** (`InvoiceStatusChoices`, `String`).
2. Add the **four** status items cleanly:
   - `Pending` → `Pending`
   - `Under Review` → `Under Review`
   - `Approved` → `Approved`
   - `Rejected` → `Rejected`
3. Save the Choice List.

![Choice List items showing Pending, Under Review, Approved, and Rejected](/images/ecm/lab02-choice-list-items.webp)

4. Assign it to the *already-existing* property on **`VendorInvoice`** without deleting or recreating the property:
   - Open **`VendorInvoice > Property Definitions` → click `InvoiceStatus` → `More` tab → `Assign choice list`** → select `InvoiceStatusChoices` → **Save** on the Property Definition and **Save** on the Class!

![Assigning a Choice List from the Property Definition More tab](/images/ecm/lab02-assign-choice-list.webp)

---

## Step 4: Upload, Preview & Search `INV-2026-001` in ICN

1. Upload a sample invoice PDF under class **`Vendor Invoice`** with **`Invoice Number = INV-2026-001`** and pick **`Pending`** from the new **`Invoice Status`** dropdown.
2. Open **ICN Search → New Search**, select **`Vendor Invoice`**, filter `Invoice Number Equals INV-2026-001` and pick **`Pending`** from the dropdown:

![ICN search dropdown populated by assigned Choice List](/images/ecm/lab02-icn-search-dropdown.webp)

3. Run search and open the invoice to verify the inline PDF renders and saved properties confirm the exact four Choice List dropdown options:

![Sample invoice PDF rendering in ICN inline viewer](/images/ecm/lab02-invoice-pdf-preview.webp)

![Saved document properties confirming Choice List persistence in ICN](/images/ecm/lab02-icn-saved-dropdown.webp)

Next, restrict who can view vs. modify uploaded documents in [Lab 3: Document-Level Security →](#topic-293).

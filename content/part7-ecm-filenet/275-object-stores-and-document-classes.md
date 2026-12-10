---
id: topic-275
slug: object-stores-and-document-classes
topicNumber: 275
title: Object Stores & Document Classes
part: 'Part 7: ECM & FileNet'
sectionNumber: 2
sectionTitle: Data Design & Content Modeling
sectionDescription: >-
  Design clean FileNet taxonomies using base Document classes, parent-to-child
  property inheritance, Property Templates, Choice Lists, Folders, and Versioning.
versionBadge: FileNet P8 5.7
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Learn how Object Stores store classes, why every custom class starts under
  Document, and how parent classes share metadata cleanly with subclasses.
prerequisites:
  - 'ACCE vs. ICN Environment Reference'
object: Document Class
action: Model Hierarchy
commandName: Subclasses & Inheritance
synonyms:
  - Document class hierarchy
  - inheritance
  - Is Inherited
  - base Document class
  - superclass vs subclass
---

# Object Stores & Document Classes

In FileNet, a **Document Class** acts like a database table schema combined with an object-oriented class in Java. It defines **which properties**, **which default security ACL**, and **which retention or event behaviors** every instance of that document carries.

![FileNet Content Model Hierarchy & Inheritance](/images/ecm/diagram-content-model-hierarchy.svg)

---

## Base `Document` vs. Custom Classes

Every Object Store starts with built-in system classes (`Document`, `Folder`, `CustomObject`). **Never modify system `Document` directly for department-specific fields**, or you clutter every document across the entire repository.

Instead, build a clean hierarchy:

1. **System `Document`:** Built-in root class providing core system properties (`DocumentTitle`, `Id`, `DateCreated`, `Creator`, `MimeType`, `ContentSize`).
2. **Department / Parent Class (`FinanceDocument`):** Inherits system properties and adds **shared domain metadata** used by all finance files (`Department`, `FiscalYear`, `BranchCode`).
3. **Specific Child Subclasses (`VendorInvoice`, `VendorContract`, `PayableDocument`):** Inherit every property marked from `FinanceDocument` automatically (`Is Inherited = True`), then add only specialized fields (`VendorName`, `InvoiceNumber`, `ContractExpiry`).

---

## Why Inheritance Matters in Practice

- **Zero duplication:** You define `Department` and its Choice List once on `FinanceDocument`. Both `VendorInvoice` and `VendorContract` receive it automatically.
- **Polymorphic SearchSQL:** Querying `FROM FinanceDocument` returns both `VendorInvoice` and `VendorContract` rows unless you explicitly add `WITH EXCLUDESUBCLASSES`.
- **Consistent governance:** Security defaults and audit definitions applied cleanly at a parent tier cascade downward unless overridden.

| Scenario | Correct Design | Why |
| :--- | :--- | :--- |
| Field needed on **one** document type (`InvoiceAmount`) | Add Property Definition directly to `VendorInvoice` | Keeps `VendorContract` forms clean |
| Field needed on **every** Finance type (`BranchCode`, `Department`) | Add Property Definition to parent `FinanceDocument` | Inherited automatically (`Is Inherited = True`) |
| Unrelated domain (`HR` vs `Finance`) | Separate top-level subclasses under `Document` | Avoids leaking HR fields into Finance |

---

## Abstract Classes vs. Concrete Classes

- **Concrete class (`Handles instances` allowed):** End users in ICN can create and upload documents directly as `VendorInvoice`.
- **Parent / organizing class:** Often holds shared metadata. Keep your naming unmistakably clear so users pick leaf classes (`VendorInvoice`) rather than vague parents during upload.

> [!TIP]
> Practice building a single custom class first in [Lab 1: Document Class, Properties & Upload →](#topic-291), then build a parent-child hierarchy in [Lab 2: Class Hierarchy, Inheritance & Choice Lists →](#topic-292).

Next, learn the crucial two-step difference between reusable templates and class definitions in [Property Templates & Property Definitions →](#topic-276).

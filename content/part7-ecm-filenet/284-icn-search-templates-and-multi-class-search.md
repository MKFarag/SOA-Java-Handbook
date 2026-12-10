---
id: topic-284
slug: icn-search-templates-and-multi-class-search
topicNumber: 284
title: ICN Search Templates & Multi-Class Search
part: 'Part 7: ECM & FileNet'
sectionNumber: 4
sectionTitle: 'Search, SearchSQL & Content Navigator'
versionBadge: IBM Content Navigator
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Configure Search Templates with Editable/Required/Read-Only/Hidden controls,
  custom Results Display columns, and Multi-Class Search without subclass traps.
prerequisites:
  - 'SearchSQL Syntax & Cheat Sheet'
object: ICN Search Template
action: Design Saved Search
commandName: Search in Multiple Classes
synonyms:
  - Search Template
  - Required search field
  - Match all vs Match any
  - Results Display
  - Search in multiple classes
---

# ICN Search Templates & Multi-Class Search

End users should never type raw SearchSQL syntax. Instead, administrators build **Saved Search Templates** in IBM Content Navigator so staff get clean form filters, required validation, and pre-chosen table columns in one click.

---

## The 4 Property Control Modes in Search Templates

Inside an ICN Search Template's **Property Options** menu, each criterion can take one of four behaviors:

| Mode | Shown to User? | User Can Edit Value? | Behavior at Runtime |
| :--- | :---: | :---: | :--- |
| **Editable** *(Default)* | Yes | Yes | Optional filter; leaving it blank ignores that predicate |
| **Required** | Yes (Red **`*`**) | Yes | Blocks Search button until a valid non-empty value is supplied |
| **Read only** | Yes *(dimmed)* | No | Displays fixed security/policy filter without letting clerks alter it |
| **Hidden** | No | No | Silently enforces backend scope (for example, `Department = 'DP0002'`) |

- **`Match all` (`AND`) vs. `Match any` (`OR`):** Set at the top of the Search Criteria panel. Keep `Match all` for precision filtering; switch to `Match any` when users search optional keywords.
- **`Results Display`:** Customize exactly which columns (`DocumentTitle`, `VendorName`, `InvoiceDate`, `Class`, `DateCreated`) appear in the table instead of generic defaults.

---

## Single-Class vs. Multi-Class Search

ICN lets you target either **one Document Class** or toggle **`Search in multiple classes`** (for querying both `VendorInvoice` and `VendorContract` together):

| Behavior | Single-Class Search | Multi-Class Search (`Search in multiple classes`) |
| :--- | :--- | :--- |
| **`Include subclasses` checkbox** | Available (enabled by default) | **Hidden cleanly by ICN UI!** |
| **Selecting a Parent Class** | Automatically finds Child classes too | Matches **ONLY** docs stored directly on that class — misses subclasses! |
| **`Include all properties`** | Unneeded (class properties already listed) | Expands criterion dropdown beyond shared base props to class-specific fields |
| **Querying a class-specific property** | Standard predicate | Docs from classes *lacking* that property simply return 0 matches cleanly |

> [!IMPORTANT]
> **Multi-Class Subclass Trap:** When **`Search in multiple classes`** is enabled, selecting parent `FinanceDocument` will **NOT** return `VendorInvoice` or `VendorContract`. You must explicitly add each leaf class (`VendorInvoice` AND `VendorContract`)!

Build both search types step-by-step in [Lab 6: Reusable ICN Search Templates →](#topic-296) and [Lab 7: Multi-Class Search in Navigator →](#topic-297). Next, customize ICN branding and desktop layout in [ICN Repositories, Desktops & Themes →](#topic-285).

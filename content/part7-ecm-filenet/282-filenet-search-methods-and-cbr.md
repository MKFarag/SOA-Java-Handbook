---
id: topic-282
slug: filenet-search-methods-and-cbr
topicNumber: 282
title: FileNet Search Methods & Full-Text CBR
part: 'Part 7: ECM & FileNet'
sectionNumber: 4
sectionTitle: 'Search, SearchSQL & Content Navigator'
sectionDescription: >-
  Query documents accurately using IBM Content Navigator Simple Search, Reusable
  Search Templates, Multi-Class Search, SearchSQL, and full-text CBR.
versionBadge: ICN / ACCE
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Know when to use ICN Simple Search, Search Templates, Multi-Class Search,
  ACCE SearchSQL, or Content Search Services (CBR) full-text queries.
prerequisites:
  - 'Bulk Security Operations & Remediation'
object: Repository Query
action: Search Content
commandName: Search & CBR
synonyms:
  - Simple Search
  - Search Templates
  - Content-Based Retrieval
  - CBR
  - CSS full-text search
---

# FileNet Search Methods & Full-Text CBR

FileNet gives administrators and end users **four distinct ways to locate content**, each designed for a specific audience and complexity level.

---

## Choosing the Right Search Method

| Method | Console | Best Used For | Key Advantage / Watch-Out |
| :--- | :--- | :--- | :--- |
| **1. ICN Simple Search** | ICN (`Search` tab) | Ad-hoc single-class or entire-repository keyword & property checks | Fast to build; **`Search in` resets to `Entire Repository`** on every new search |
| **2. Saved Search Template** | ICN (`Save`) | Daily operational forms with locked constraints, custom columns, and validation | Supports `Editable`, `Required` (red `*`), `Read only`, and `Hidden` inputs |
| **3. Multi-Class Search** | ICN (`Search in multiple classes`) | Searching across `VendorInvoice` and `VendorContract` at once | **Hides `Include subclasses`** — you must explicitly pick leaf classes |
| **4. ACCE SearchSQL** | ACCE (`New Search > SQL View`) | Engineering diagnostics, audit reports, Java `SearchScope`, bulk batches | Requires exact syntax (`SELECT This...`, unquoted UTC dates) |

---

## Metadata Search vs. Full-Text Content-Based Retrieval (CBR)

- **Metadata Search:** Translates directly into SQL against your Object Store database (`VendorName = 'Acme'`, `DateCreated >= ...`). Instantaneous and enabled on all indexed properties by default.
- **Content-Based Retrieval (CBR):** Searches *inside* PDFs, Office files, and extracted attachments using **IBM Content Search Services (CSS)** (`CONTAINS(d.*, 'overdue')` joined to `ContentSearch`).
  - Only classes and string properties marked **`CBR Enabled = True`** get indexed by CSS.
  - Because CSS indexing runs **asynchronously**, a newly uploaded PDF may take a few seconds before matching a `CONTAINS(...)` query.

---

## Security Trimming Is Automatic

Regardless of whether a clerk uses an ICN Search Template or an engineer executes SearchSQL inside Java:
- CPE intersects every search result against the caller's security token.
- Unauthorized documents simply **do not appear** in results — no special `WHERE` clause is needed to prevent data leaks.

Next, master every FileNet SQL rule and syntax pitfall in [SearchSQL Syntax & Cheat Sheet →](#topic-283).

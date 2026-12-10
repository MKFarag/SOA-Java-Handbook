---
id: topic-272
slug: what-is-ecm-and-document-lifecycle
topicNumber: 272
title: What Is ECM & Document Lifecycle
part: 'Part 7: ECM & FileNet'
sectionNumber: 1
sectionTitle: ECM & FileNet Foundations
sectionDescription: >-
  Learn what Enterprise Content Management solves, how IBM FileNet P8 organizes
  storage and runtime layers, and which admin console does what.
versionBadge: ECM Core
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Understand why enterprises move from shared folders to ECM platforms and trace
  a document across its 7 lifecycle stages and 6 core pillars.
object: Enterprise Document
action: Manage Lifecycle
synonyms:
  - Enterprise Content Management
  - FileNet P8 overview
  - 6 pillars of ECM
  - document lifecycle stages
---

# What Is ECM & Document Lifecycle?

A **shared network drive** (`Z:\Finance\Final_v3_NEW.pdf`) works for five people and breaks for five hundred. Files get duplicated, overwritten without history, misplaced in nested folders, or exposed to the wrong team.

**Enterprise Content Management (ECM)** solves this by treating every document as **structured enterprise data** — storing the file binary alongside typed metadata (properties), security permissions, version history, and automated business rules.

---

## Shared Drive vs. ECM Platform

| Dimension | Shared Network Folder | Enterprise Content Management (FileNet) |
| :--- | :--- | :--- |
| **How you find files** | Guess the folder path or exact filename | Query structured metadata (`VendorName`, `InvoiceDate`) and full-text content |
| **Security control** | Coarse folder NTFS permissions | Class-level defaults, document-level ACLs, and inheritance |
| **History & edits** | `Final.pdf`, `Final_v2.pdf`, overwrites | Formal Major/Minor versions (`1.0`, `1.1`, `2.0`) and immutable audit logs |
| **Validation** | Anyone can drop any file anywhere | Required fields, choice lists, and min/max constraints enforced at upload |
| **Retention & compliance** | Manual cleanup (or kept forever) | Calculated retention dates, holds, and governed disposition |

> [!TIP]
> Think of an ECM system as a **database + vault + workflow engine** wrapped together: the binary PDF lives in storage, while searchable properties and security rules live in a transactional SQL database.

---

## The 6 Core Pillars of ECM

Every topic in this section maps cleanly to one of six practical ECM capabilities:

| Pillar | What It Does | Real Banking / Invoice Example |
| :--- | :--- | :--- |
| **1. Capture** | Brings paper scans, PDFs, Office files, and e-forms into the repository | Scanning vendor invoices or uploading PDFs via IBM Content Navigator |
| **2. Manage** | Classifies documents into typed classes with properties and versions | Storing a file as `VendorInvoice` with `VendorName` and `Amount` |
| **3. Secure** | Enforces Role-Based Access Control (RBAC) down to individual documents | Viewers can open receipts; only Finance Editors can replace versions |
| **4. Search** | Finds documents by metadata predicates or full-text content | Running SearchSQL `WHERE Department = 'Finance' AND DateCreated >= ...` |
| **5. Automate** | Runs custom Java handlers when documents are created or updated | Auto-generating a `SerialNumber` or auto-filing into `/YYYY/MM/DD/` |
| **6. Govern** | Enforces retention schedules, legal holds, and safe disposal | Calculating `ClosureDate = DateCreated + RetentionYears` |

---

## The 7 Stages of a Document's Lifecycle

```
1. Create ──▶ 2. Capture ──▶ 3. Classify ──▶ 4. Use & Revise
                                                    │
7. Dispose ◀── 6. Retain & Govern ◀── 5. Route & Automate
```

1. **Create:** A vendor sends an invoice PDF, or an employee generates a contract.
2. **Capture:** IBM Content Navigator (ICN) or a batch scanner ingests the binary content.
3. **Classify:** The user (or Entry Template) picks a **Document Class** (such as `VendorInvoice`) and fills required metadata.
4. **Use & Revise:** Authorized users view, check out, and save new Minor/Major versions without losing older drafts.
5. **Route & Automate:** Content Platform Engine fires **Events** that auto-file the document or notify teams via **Event Actions**.
6. **Retain & Govern:** Compliance rules lock edits or calculate retention dates so records cannot be deleted early.
7. **Dispose:** After the retention window expires cleanly, records are archived or purged with an audit trail.

---

## How Content & Metadata Stay Separate

In FileNet, a **Document Object** is NOT just a filename on disk:

- **Metadata (Database Row):** Stored in the Object Store relational database (`DocumentTitle`, `VendorName`, `DateCreated`, `Security`). Queries read this table in milliseconds.
- **Content Elements (Storage Area):** The actual `.pdf`, `.docx`, or scanned `.tiff` binary stored in a File Storage Area, Advanced Storage Area, or Database BLOB.
- **Containment Relationship (Folders):** Folders are virtual containers linking pointers to documents — one document can even be filed in multiple folders without duplicating the PDF binary.

Next, explore how IBM FileNet P8 separates its client apps, engine services, databases, and storage layers in [FileNet P8 Architecture & Components →](#topic-273).

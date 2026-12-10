---
id: topic-278
slug: taxonomy-folders-versioning-entry-templates
topicNumber: 278
title: Taxonomy, Folders, Versioning & Entry Templates
part: 'Part 7: ECM & FileNet'
sectionNumber: 2
sectionTitle: Data Design & Content Modeling
versionBadge: ICN / ACCE
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Understand FileNet folder containment vs. real disk directories, major/minor
  versioning, and Entry Templates that simplify end-user uploads.
prerequisites:
  - 'Choice Lists & Controlled Metadata'
object: Folder & Versioning
action: Structure Repository
commandName: Containment & Entry Templates
synonyms:
  - folder containment
  - pathName
  - Major vs Minor version
  - check-out check-in
  - Entry Template
---

# Taxonomy, Folders, Versioning & Entry Templates

Once classes and properties are ready, you need a clean way to **organize where documents live**, **track revisions safely**, and **guide end users through upload forms**.

---

## Folders Are Containment Pointers, Not OS Directories

In Windows or Linux, moving a file moves bytes on a disk. In FileNet P8:

- A **Folder** (`Folder` class) is an object stored in the Object Store database with a unique `PathName` (such as `/Finance/Payable/2026/11/13`).
- Filing a document into a folder creates a **Referential Containment Relationship (RCR)** linking the folder to the document `Id`.
- **Key consequences:**
  1. One document can be **filed in two folders** (multi-filed) without copying the PDF binary on storage.
  2. Deleting an **unfiled** reference (`unfile`) leaves the Document object intact inside the Object Store (still queryable via SearchSQL!).
  3. **Path Trap:** In ACCE SearchSQL (`This INFOLDER '/Finance/Payable'`), the root path starts immediately at `/` inside the Object Store — it **never** includes your ICN repository display name (like `/Enterprise Repo`).

---

## Versioning & Reservation Lifecycle

FileNet supports **Major (`1.0`, `2.0`, `3.0`)** and **Minor (`0.1`, `0.2`, `1.1`)** document versions linked inside a `VersionSeries`:

| Action | Version State Change | Visibility to Standard Viewers |
| :--- | :--- | :--- |
| **Add as Minor Version** | `0.1` *(In Process)* | Restricted (requires view-minor permission) |
| **Promote / Check-in Major** | `1.0` *(Released)* | Visible to all authorized Viewers |
| **Check-out** | Locks Version Series (`Reservation` created) | Other editors blocked from editing concurrently |
| **Check-in** | Creates `1.1` *(Minor)* or `2.0` *(Major)* and releases lock | Replaces current version while keeping `1.0` archived |
| **Cancel Checkout** | Discards uncommitted Reservation | Restores original state with zero leftover clutter |

> [!NOTE]
> Even **metadata-only edits** (`Save`) can operate cleanly without uploading new content files, whereas **replacing the binary file** requires `Check-out -> Check-in` (with `Check-in major/minor` rights).

---

## Entry Templates: Making ICN Forms Effortless

Default upload wizards in ICN show *every* property in alphabetical or schema order. An **Entry Template** in ICN lets admins customize:
- **Which Document Class** is preselected automatically.
- **Form Layout:** Hide internal Java-populated fields (`SerialNumber`, `ClosureDate`), make `VendorName` bold/required, and supply default values.
- **Target Destination Folder:** Automatically file uploaded documents into `/Finance/Incoming` without asking the user to browse a deep folder tree.

You now have the full modeling toolkit. Next, move into access governance with [FileNet Security Model & ACLs →](#topic-279).

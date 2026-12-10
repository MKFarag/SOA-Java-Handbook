---
id: topic-279
slug: filenet-security-model-and-acls
topicNumber: 279
title: FileNet Security Model & ACLs
part: 'Part 7: ECM & FileNet'
sectionNumber: 3
sectionTitle: 'Security, ACLs & Bulk Remediation'
sectionDescription: >-
  Control who can read, revise, or manage documents using FileNet Access Control
  Lists (ACLs), inheritance sources, and safe batch remediation.
versionBadge: FileNet P8 5.7
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Learn how Access Control Lists (ACLs), permission sources, Allow vs. Deny
  precedence, and Least Privilege work together inside Content Platform Engine.
prerequisites:
  - 'Taxonomy, Folders, Versioning & Entry Templates'
object: Access Control List
action: Enforce Permissions
commandName: Security Tab > ACL
synonyms:
  - ACL
  - Default Instance Security
  - Inherited permissions
  - Allow vs Deny
  - Principal
---

# FileNet Security Model & ACLs

FileNet enforces security on **every object** — Object Stores, Document Classes, Folders, and individual Documents. When a user opens a link or runs SearchSQL, **Content Platform Engine (CPE)** automatically hides any row the user cannot view.

---

## How Permissions Combine on One Document

A Document's effective **Access Control List (ACL)** merges rules from up to four **Permission Sources**:

| Permission Source | Where Configured | Typical Purpose |
| :--- | :--- | :--- |
| **1. Direct** | Document `Security` tab | Explicit per-document grants (such as assigning a specific Viewer or Editor) |
| **2. Default Instance Security** | Document Class `Default Instance Security` tab | Automatically stamped on every newly created document of that class |
| **3. Security Folder** *(Inherited)* | A folder assigned as the document's `SecurityParent` | Departmental folder ACLs cascade down to all filed files |
| **4. Security Policy** | Security Policy attached to the Document Class | Automatic ACL transitions across versioning states (`In Process` → `Released`) |

---

## Precedence Rule: Explicit `Deny` Always Wins

Before granting access, CPE checks every entry matching the user or any LDAP group they belong to:

1. **Deny beats Allow:** If a user belongs to both `FinanceEditors` (**Allow** Modify) and `SuspendedStaff` (**Deny** Modify), access is **Denied**.
2. **Same-source group addition:** If no `Deny` exists, `Allow` permissions across all matching groups stack together (union of grants).
3. **Unknown user = Implicit Deny:** Removing `Authenticated Users` without adding explicit groups locks everyone except Object Store Admins out.

---

## Inherited Defaults & Safe Least Privilege

> [!IMPORTANT]
> **Never Blindly Wipe Inherited Admin Access:** Before removing broad permissions (such as `#AUTHENTICATED-USERS`), keep Object Store administrators intact so admins are never locked out of orphaned documents. Verify your real directory groups (`FinanceAdmins`, `P8Admins`, etc.) directly on the existing `Security` tab rather than guessing group names.

- **Principle of Least Privilege:** Grant Viewers **only** read/download rights (`View content`), Editors create/revise rights without delete/ACL control, and Administrators full governance.
- **Avoid Per-User Direct ACLs at Scale:** Prefer **Security Groups** (`FinanceViewers`, `FinanceEditors`) over individual user IDs whenever permissions need long-term maintenance.

Next, examine exact document rights masks and the `#CREATOR-OWNER` pitfall in [Document Permissions & `#CREATOR-OWNER` →](#topic-280).

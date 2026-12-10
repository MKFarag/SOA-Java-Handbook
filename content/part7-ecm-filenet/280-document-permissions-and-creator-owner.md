---
id: topic-280
slug: document-permissions-and-creator-owner
topicNumber: 280
title: 'Document Permissions & #CREATOR-OWNER'
part: 'Part 7: ECM & FileNet'
sectionNumber: 3
sectionTitle: 'Security, ACLs & Bulk Remediation'
versionBadge: FileNet P8 5.7
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Compare built-in FileNet permission levels (Viewer vs. Custom Editor vs. Full
  Control) and uncover why #CREATOR-OWNER overrides field locks.
prerequisites:
  - 'FileNet Security Model & ACLs'
object: Permission Mask
action: Tune Rights
commandName: Add Permissions
synonyms:
  - Viewer vs Editor rights
  - '#CREATOR-OWNER'
  - View content
  - Modify all properties
  - Major versioning
---

# Document Permissions & `#CREATOR-OWNER`

Assigning a built-in role blindly can accidentally let an Editor delete documents or rewrite security permissions. Understanding individual **Permission Masks** lets you build exact enterprise roles cleanly.

---

## Standard Access Levels vs. Custom Editor Rights

In ACCE's **Add Permissions** dialog, every selection applies **one permission profile** to **all currently checked principals**. That means you always add Viewers in one pass and Custom Editors in a separate pass!

| Capability | Viewer (`View content`) | Controlled Editor (`Custom`) | Full Control (`Owner`) |
| :--- | :---: | :---: | :---: |
| Open properties & download PDF (`View content`) | Yes | Yes | Yes |
| Edit metadata (`Modify all properties`) | No | Yes | Yes |
| Save drafts & new versions (`Minor / Major versioning`) | No | Yes | Yes |
| Inspect ACL (`Read permissions`) | No | Yes | Yes |
| Delete document (`Delete`) | No | **No** | Yes |
| Change ACL (`Modify permissions`) | No | **No** | Yes |
| Change document owner (`Modify owner`) | No | **No** | Yes |

> [!TIP]
> Keeping **Delete**, **Modify permissions**, and **Modify owner** unchecked for operational Editors prevents accidental deletions and unauthorized privilege escalation while allowing full day-to-day authoring.

---

## The `#CREATOR-OWNER` Real-World Gotcha

On almost every FileNet Object Store out of the box, a class's **Default Instance Security** grants **`Full Control`** to the special security principal **`#CREATOR-OWNER`**.

What does that cause when you combine it with custom property protection (see [Lab 10](#topic-300))?

1. Suppose you protect a generated `ClosureDate` field by setting `Modification Access Required = Modify all properties`.
2. **User B** (a Reviewer or Viewer without `Modify all properties`) tries to edit `ClosureDate` — **Blocked! Error!**
3. **User A** (who *uploaded* the document — `#CREATOR-OWNER`) opens that exact same document — User A **inherits Full Control as Creator** and **can still overwrite `ClosureDate`** unless an administrator removes or downgrades `#CREATOR-OWNER` in Default Instance Security!

> [!WARNING]
> **Partial vs. Complete Protection:** Using `Modification Access Required` alone blocks *other* users (`User B`), but **does not block the original creator (`User A`)** if `#CREATOR-OWNER` retains Full Control. Always audit the `Security` tab of newly created instances!

Apply Viewer vs. Custom Editor ACLs step-by-step in [Lab 3: Document-Level Security →](#topic-293), and next learn how to fix permissions safely across hundreds of existing files in [Bulk Security Operations & Remediation →](#topic-281).

---
id: topic-274
slug: acce-vs-icn-environment-reference
topicNumber: 274
title: ACCE vs. ICN Environment Reference
part: 'Part 7: ECM & FileNet'
sectionNumber: 1
sectionTitle: ECM & FileNet Foundations
versionBadge: ICN / ACCE
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Centralized guide to ACCE vs. IBM Content Navigator, naming rules (Display
  Name vs. Symbolic Name vs. ICN ID), and lab hygiene conventions.
prerequisites:
  - 'FileNet P8 Architecture & Components'
object: Admin & Client Consoles
action: Configure Environment
commandName: /acce and /navigator
synonyms:
  - Administration Console for Content Platform Engine
  - IBM Content Navigator
  - Symbolic Name vs Display Name
  - ICN Desktop URL
---

# ACCE vs. ICN Environment Reference

Instead of repeating console login paths and naming reminders in every lab, this page acts as your **single reference sheet** before starting any configuration or lab exercise.

---

## Which Console Should You Open?

| Console | Typical URL Path | Audience | Use It For |
| :--- | :--- | :--- | :--- |
| **ACCE** *(Admin Console for Content Platform Engine)* | `https://<host>:<port>/acce` | FileNet Administrators & Developers | Creating Property Templates, Choice Lists, Document Classes, Security Policies, Code Modules, Event Actions, Subscriptions, and raw SearchSQL (`SQL View`) |
| **ICN** *(IBM Content Navigator)* | `https://<host>:<port>/navigator/?desktop=<id>` | End Users & ICN Admins | Uploading/browsing documents, testing metadata & saved Search Templates, configuring Desktops, Repositories, and Themes (`Administration` view) |

> [!NOTE]
> **Self-Signed Lab Certificates:** Test/lab servers often use self-signed HTTPS certificates. Accept the browser security prompt once per session, sign in with your lab directory account, and keep both `/acce` and `/navigator` open in adjacent tabs so schema edits in ACCE can be verified right away in ICN.

---

## Naming Rules That Prevent Real Errors

FileNet uses **three distinct identifiers** across ACCE and ICN, and mixing them up causes hard-to-spot bugs:

| Identifier Type | Allowed Characters | Where Used | Example |
| :--- | :--- | :--- | :--- |
| **Display Name** | Spaces, letters, numbers | What humans see in forms, columns, and menus | `Invoice Date`, `Vendor Invoice` |
| **Symbolic Name** *(ACCE Property / Choice List / Subscription)* | Letters, digits, underscores `_` (no spaces) | Java API `getProperties()`, SearchSQL, subscriptions | `InvoiceDate`, `Vendor_Invoice` |
| **Symbolic Name** *(ACCE New Class Wizard Auto-fill)* | Strips spaces/underscores when auto-generating from Display Name | ACCE Class hierarchy & SearchSQL `FROM` clause | Display `National ID Document` → Symbolic `NationalIDDocument` |
| **ICN Repository / Desktop ID** | **Alphanumeric ONLY** (underscores `_` and hyphens rejected by ICN validation) | ICN Admin URLs (`?desktop=FINANCE01`) and desktop configuration | `FINANCE01` (valid), `FINANCE_01` (invalid!) |

> [!WARNING]
> **Display vs. Symbolic Trap:** In Java code (`props.getStringValue("...")`) and SearchSQL (`WHERE ...`), you **always** use the exact case-sensitive **Symbolic Name** (`InvoiceDate`), never the Display Name (`Invoice Date`).

---

## Naming Convention Used Across This Guide

In classroom environments where 20+ students share one Object Store, instructors often ask everyone to prefix objects with `S01_` or `L01_`. In production architecture (and across clean examples in this guide), you group designs by **domain naming**:

- **Clean Business Names:** `NationalIDDocument`, `FinanceDocument`, `VendorInvoice`, `VendorContract`, `RetentionYears`, `ClosureDate`, `PayableDocument`.
- **Shared-Lab Tip:** If you are sharing a single sandbox Object Store with teammates during training, simply append a short personal tag (such as `_Alex` or `_01`) to your Display and Symbolic Names so your classes do not collide with someone else's.

---

## FileNet Java Libraries Download (For Labs 9, 10 & BRD)

If you are setting up Eclipse or compiling custom FileNet Java handlers (`Jace.jar`, `log4j-1.2.17.jar`, `xlxpScanner.jar`, `xlxpScannerUtils.jar`), download the archived JARs directly from:

- **Google Drive `Libraries` Folder:** [Open FileNet `Libraries` Folder on Drive](https://drive.google.com/drive/folders/1_VAi7iFeYX6xzArcirwyBZHp_ueXsNpr)
- **Full Eclipse / `javac` / Maven Setup Guide + Individual Archive Links:** [FileNet Libraries & Eclipse Setup →](#topic-287)

---

## Quick Troubleshooting Refresh Rule

Whenever you change **schema metadata** in ACCE (new class, new property, assigned choice list, updated Event Action):
1. Click **Save** inside the ACCE tab.
2. Refresh your **ICN browser tab** (or sign out and back in if a desktop/theme changed) so ICN drops its cached class definition before testing.

You are ready to design data models in [Object Stores & Document Classes →](#topic-275).

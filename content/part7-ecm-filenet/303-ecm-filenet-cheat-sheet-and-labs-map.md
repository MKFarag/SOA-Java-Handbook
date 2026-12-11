---
id: topic-303
slug: ecm-filenet-cheat-sheet-and-labs-map
topicNumber: 303
title: ECM & FileNet Cheat Sheet & Labs Map
part: 'Part 7: ECM & FileNet'
sectionNumber: 8
sectionTitle: Master Reference & Labs Map
sectionDescription: >-
  One-page FileNet P8 troubleshooting table, Google Drive Libraries links, and a
  complete clickable curriculum map across all 32 Part 7 topics.
versionBadge: Master Reference
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  One-page FileNet P8 quick reference: critical ACCE/ICN/SearchSQL/Java gotchas,
  Libraries links, and direct navigation across all 10 Labs + both BRD Blueprints.
prerequisites:
  - 'BRD 2: Credit Admin (TRN00001)'
object: ECM Mastery Map
action: Navigate & Review
commandName: Complete Part 7 Index
synonyms:
  - FileNet cheat sheet
  - ECM labs map
  - FileNet troubleshooting
  - Jace.jar quick ref
---

# ECM & FileNet Cheat Sheet & Labs Map

Use this page as your **daily quick-reference index** before admin maintenance, Java Event Action deployments, or technical interviews.

---

## Top 10 FileNet P8 Pitfalls & Instant Fixes

| # | Symptom / Failure | Exact Root Cause | Instant Fix |
| :---: | :--- | :--- | :--- |
| **1** | New Property Template missing from upload form | Template not attached as Property Definition on Class | Open `Class > Property Definitions > Add` |
| **2** | ACCE rejects Data Type typing (`String` / `DateTime`) | Autocomplete requires clicking item & space in `Date Time` | Type `Date Time` (with space) and click option |
| **3** | `FNRAC1004E` on Upload | Document added with no content binary | Attach real sample file (or uncheck *With Content* in ACCE) |
| **4** | `FNRAC4004E` in ACCE SQL View | `This` missing as first `SELECT` column | Begin query with `SELECT This, ...` |
| **5** | SearchSQL Date comparison fails | Timestamp wrapped in quotes (`'2026-...'`) | Remove quotes: `2026-11-13T00:00:00.000` |
| **6** | `INFOLDER` returns 0 rows | Included ICN repository display prefix | Start directly at Object Store root (`'/Finance/Payable'`) |
| **7** | Multi-Class search skips child docs | `Include subclasses` disappears in multi-class mode | Explicitly pick leaf classes (`NationalIDDocument` & `VendorInvoice`) |
| **8** | ICN Custom Banner Logo broken or truncated | Base64 PNG string exceeds `~1,614` chars | Host URL externally or compress icon `< 1 KB` PNG |
| **9** | Event Action loops infinitely or fails on save | Subscribed to `Update Event` or property set `Read Only` | Subscribe to `Creation Event` only; keep async target fields `Read/Write` |
| **10** | Event Action classloader conflict (`LinkageError`) | Bundled `Jace.jar` inside uploaded Code Module JAR | Keep `Jace.jar` compile-only; package **only** your `.class` files |

---

## Official Libraries & Technical Drive Links

- **Technical Root Google Drive:** [Open `Technical` Google Drive Folder](https://drive.google.com/drive/folders/1RPwlFL4PVLLf4VqQMs8tiE-Hi6QmD4d1)
- **Libraries Folder (`Jace.jar`, `log4j`, `xlxpScanner`):** [Open FileNet `Libraries` Folder](https://drive.google.com/drive/folders/1_VAi7iFeYX6xzArcirwyBZHp_ueXsNpr)
- **Complete Eclipse / javac / Maven setup + individual archive links:** [FileNet Libraries & Eclipse Setup →](#topic-287)

---

## Complete Part 7 Curriculum & Labs Map

| Topic # | Module | Key Skill Built | Direct Link |
| :---: | :--- | :--- | :--- |
| **272–274** | **Foundations** | 6 ECM Pillars, 5 FileNet P8 Layers (`CPE`/`GCD`/`CSS`), ACCE vs ICN rules | [Start Foundations →](#topic-272) |
| **275–278** | **Data Design** | Classes & inheritance, Property Templates vs Definitions, Choice Lists, Folders | [Start Modeling →](#topic-275) |
| **279–281** | **Security** | ACL Sources, Viewer vs Custom Editor masks, `#CREATOR-OWNER`, Batch Pilot | [Start Security →](#topic-279) |
| **282–285** | **Search & ICN** | SearchSQL syntax, Search Templates, Multi-Class pitfalls, Desktops & Themes | [Start Search →](#topic-282) |
| **286–290** | **Automation & Java** | Subscriptions, Libraries (`Jace.jar`), `EventActionHandler`, Java Cookbook | [Start Automation →](#topic-286) |
| **291** | **Lab 1** | Create `NationalIDDocument` (`CustomerName`, `NationalIdNumber`, `DateOfBirth`, `ExpiryDate`), PDF Preview & Search | [Open Lab 1 →](#topic-291) |
| **292** | **Lab 2** | Class Hierarchy (`FinanceDocument -> VendorInvoice`, 6 Props), Post-Assign 4 Choice List Items | [Open Lab 2 →](#topic-292) |
| **293** | **Lab 3** | Two-Pass Document Security (Viewer vs Custom Editor) + Live UI Verification Matrix | [Open Lab 3 →](#topic-293) |
| **294** | **Lab 4** | 6-Doc Test Dataset, 5 ICN Simple Searches & Full `Q1–Q21 + Bonus` ACCE SearchSQL | [Open Lab 4 →](#topic-294) |
| **295** | **Lab 5** | Bulk Security Remediation (`OLD-001..003` vs `NEW-001` Control, Pilot + Full Batch) | [Open Lab 5 →](#topic-295) |
| **296** | **Lab 6** | Reusable `NationalIDDocument` Search Template (`Operators`, `Required *`, `Recent Searches`) | [Open Lab 6 →](#topic-296) |
| **297** | **Lab 7** | Multi-Class Search (`NationalIDDocument` + `VendorInvoice`, `Class` col, `Only me`, Edit/Rerun) | [Open Lab 7 →](#topic-297) |
| **298** | **Lab 8** | 4-Phase ICN Repository (`Connect/Log In`), Desktop (`BEFORE`), Custom Theme & Logo (`AFTER`) | [Open Lab 8 →](#topic-298) |
| **299** | **Lab 9** | `SerialNumberHandler.jar` Export, Event Action (`Class`), `Creation Event` Subscription (`OG` vs Pro) | [Open Lab 9 →](#topic-299) |
| **300** | **Lab 10** | `ClosureDateHandler.jar` UTC Math (`10yr/5yr/Min>=1`) & `#CREATOR-OWNER` Protection | [Open Lab 10 →](#topic-300) |
| **301** | **BRD 1: Finance Payable** | Full Spec Blueprint: `PayableDocument`, 4 Choice Lists, Xerox tracking, 3 Reports & `PayableAutoFilingHandler` | [Open Payable BRD →](#topic-301) |
| **302** | **BRD 2: Credit Admin** | Full Spec Blueprint: `CreditAdmin` + 6 Subclasses, 9 Choice Lists (`49` Doc Types), 6 Search Templates & `CreditAdminAutoFilingHandler` | [Open Credit Admin BRD →](#topic-302) |

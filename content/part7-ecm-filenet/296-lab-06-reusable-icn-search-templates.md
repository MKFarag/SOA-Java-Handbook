---
id: topic-296
slug: lab-06-reusable-icn-search-templates
topicNumber: 296
title: 'Lab 6: Reusable ICN Search Templates'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 06
difficulty: Beginner
readingTime: 4 min read
shortDescription: >-
  Spec blueprint for saving an ICN Search Template on NationalIDDocument with
  Required (*) validation, Like operators, Results Display columns, and Recent Searches reuse.
prerequisites:
  - 'Lab 5: Bulk Security Remediation (Find & Fix)'
  - 'ICN Search Templates & Multi-Class Search'
object: ICN Search Template
action: Configure & Save
commandName: Results Display & Property Options
synonyms:
  - Lab 6 FileNet
  - NationalIDDocument search template
  - Required red asterisk
  - Results Display Name contains
  - Recent Searches
---

# Lab 6: Reusable ICN Search Templates

> [!NOTE]
> **Requirement Brief:** Build and save a reusable **ICN Search Template** targeting **`NationalIDDocument`** (Lab 1), configure `NationalIdNumber` as **Required (`*`)** plus `CustomerName Like`, customize `Results Display` columns, save the search, then reopen it from **Recent Searches** and re-run with updated values.

---

## 1. Search Template Specification (`NationalIDDocument`)

| Setting | Target Value |
| :--- | :--- |
| **Target Class** | `National ID Document` (`NationalIDDocument`) |
| **Match Mode** | `Match all` (`AND`) |
| **Template Name** | `NationalID Search Template` *(add your lab prefix if sharing)* |
| **Results Display Columns** | Standard columns + `National ID Number`, `Customer Name` *(filter via `Name contains`)* |

### Search Criteria & Property Modes

| # | Property | Operator | Sample Test Value | `Property is` Mode | Behavior at Runtime |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | `NationalIdNumber` | `Equals` | `TEST-NID-QA-001` | **`Required`** *(Red `*`)* | Blocks empty submission cleanly |
| **2** | `CustomerName` | `Like` | `%Test%` → `%NTI Test%` | `Editable` | Allows swapping wildcard text on re-runs |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Search Criteria, Operators &amp; Results Display</summary>

1. Open **ICN → Search → New Search** → click **`Entire Repository`** → select **`National ID Document`** (`NationalIDDocument`).

![ICN class tree selector picking NationalIDDocument for reusable search](/images/ecm/lab06-class-tree-selector.webp)

2. Add **`National ID Number`** (`Equals`) and **`Customer Name`** (`Like`), and inspect the supported operators menu (`Starts With`, `Ends With`, `Like`, `Not Like`, `Equals`, `Not Equal`, etc.).

![Adding custom property criteria in ICN Search builder](/images/ecm/lab06-property-filter.webp)

![Full supported operator menu in IBM Content Navigator Search](/images/ecm/lab06-supported-operators.webp)

3. On `National ID Number`, click **Property Options → `Property is` → `Required`** (vs `Editable`, `Read only`, `Hidden`).

![Property Options popup offering Editable, Required, Read only, and Hidden](/images/ecm/lab06-property-options-modes.webp)

4. Open **`Results Display`**, type in **`Name contains`** to filter custom fields quickly, move desired columns to **Selected**, run Search, then click **Save**.

![Results Display modal selecting visible result table columns](/images/ecm/lab06-results-display-columns.webp)

![Save Search dialog storing reusable ICN Search Template](/images/ecm/lab06-save-search-dialog.webp)

</details>

---

## 2. Verification & Reuse Matrix

| Check | User Action | Expected Result |
| :---: | :--- | :--- |
| **1** | Close tab → double-click template under **Recent Searches** | Reopens with saved class, columns, and red `*` intact |
| **2** | Clear `NationalIdNumber` (`*`) → click **Search** | Blocked immediately by client validation |
| **3** | Enter `TEST-NID-QA-001` + update `CustomerName` to `%NTI Test%` | Template re-executes cleanly without editing schema |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Recent Searches, Required Validation &amp; Re-Run</summary>

1. Close the search tab and reopen your saved template under **Recent Searches**.

![Saved template listed under Recent Searches in Navigator](/images/ecm/lab06-recent-searches.webp)

2. Leave `National ID Number` empty and click **Search** to confirm Required validation triggers.

![Red asterisk Required validation blocking incomplete search submission](/images/ecm/lab06-required-validation.webp)

3. Fill `TEST-NID-QA-001` + change `Customer Name` to `%NTI Test%` and re-run Search.

![Template re-executed with modified Customer Name criterion returning matching result](/images/ecm/lab06-rerun-results.webp)

</details>

Next: [Lab 7: Multi-Class Search in Navigator →](#topic-297)

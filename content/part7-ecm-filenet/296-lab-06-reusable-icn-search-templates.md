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
readingTime: 5 min read
shortDescription: >-
  Build a reusable ICN Search Template on NationalIDDocument with Supported
  Operators, Required (*) validation, Results Display columns, and Recent Searches rerun.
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

**Goal:** Build and save a reusable **ICN Search Template** targeting **`NationalIDDocument`** (from Lab 1) with custom metadata criteria (`NationalIdNumber`, `CustomerName`), explore all supported text operators, configure custom **`Results Display`** columns, mark **`NationalIdNumber` Required (`*`)**, save the search, then reopen it from **Recent Searches** and re-run with updated values.

---

## Step 1: Select Target Class (`NationalIDDocument`)

1. Open **IBM Content Navigator → Search → New Search**.
2. Click **`Entire Repository`** under `Search in`, navigate the class tree, and select **`National ID Document` (`NationalIDDocument`)**.

![ICN class tree selector picking NationalIDDocument for reusable search](/images/ecm/lab06-class-tree-selector.webp)

---

## Step 2: Configure Custom Properties, Operators & `Property Options`

1. In the criteria row property dropdown, filter and select **`National ID Number`** (`Equals` → `TEST-NID-QA-001`), then click **Add Property** and add **`Customer Name`** (`Like` → `%Test%`).

![Adding custom property criteria in ICN Search builder](/images/ecm/lab06-property-filter.webp)

2. Open the **operator dropdown** to inspect supported text operators (`Starts With`, `Ends With`, `Like`, `Not Like`, `Equals`, `Not Equal`, `Less Than`, `Greater Than`, `Include Any`, etc.), alongside `Match all` / `Match any`:

![Full supported operator menu in IBM Content Navigator Search](/images/ecm/lab06-supported-operators.webp)

3. Click **Property Options** on `National ID Number` → set `Property is` to **`Required`** (notice **`Editable`**, **`Required`**, **`Read only`**, and **`Hidden`** modes — Required adds a red **`*`**):

![Property Options popup offering Editable, Required, Read only, and Hidden](/images/ecm/lab06-property-options-modes.webp)

---

## Step 3: Filter `Results Display` Columns & Save Search Template

1. Click **`Results Display`**, type a filter prefix into **`Name contains`** on the left (`Available properties`) to narrow down your custom fields fast, move desired columns to **Selected**, and click **OK**.

![Results Display modal selecting visible result table columns](/images/ecm/lab06-results-display-columns.webp)

2. Click **Search** to confirm the matching document returns cleanly, then click **Save** (`Name` + optional Description) to store the template:

![Save Search dialog storing reusable ICN Search Template](/images/ecm/lab06-save-search-dialog.webp)

---

## Step 4: Reopen from `Recent Searches`, Test Required Validation & Re-Run

1. Close the search tab and confirm your template appears under **Recent Searches** (double-click to launch):

![Saved template listed under Recent Searches in Navigator](/images/ecm/lab06-recent-searches.webp)

2. Clear `National ID Number` (`*`) and try clicking **Search** — ICN stops submission with a Required validation prompt:

![Red asterisk Required validation blocking incomplete search submission](/images/ecm/lab06-required-validation.webp)

3. Re-enter `TEST-NID-QA-001`, change `Customer Name` to `%NTI Test%`, and click **Search** again to verify the saved template is genuinely reusable with different inputs:

![Template re-executed with modified Customer Name criterion returning matching result](/images/ecm/lab06-rerun-results.webp)

Next, extend search templates across two independent document classes at once in [Lab 7: Multi-Class Search in Navigator →](#topic-297).

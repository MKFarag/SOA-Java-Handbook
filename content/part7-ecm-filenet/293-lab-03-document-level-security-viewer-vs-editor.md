---
id: topic-293
slug: lab-03-document-level-security-viewer-vs-editor
topicNumber: 293
title: 'Lab 3: Document-Level Security (Viewer vs. Editor)'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 03
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Grant Viewer read-only access and Custom Editor versioning rights on an isolated
  document in two separate ACL passes, then verify every allowed/blocked UI action live.
prerequisites:
  - 'Lab 2: Class Hierarchy, Inheritance & Choice Lists'
  - 'Document Permissions & #CREATOR-OWNER'
object: Document ACL
action: Configure Viewer & Editor
commandName: Security > Add Permissions
synonyms:
  - Lab 3 FileNet
  - Viewer vs Custom Editor
  - two Add Permissions passes
  - Modify permissions unchecked
---

# Lab 3: Document-Level Security (Viewer vs. Editor)

**Goal:** Restrict direct ACL permissions on an isolated `VendorInvoice` test document so a **Viewer** user can only open/download the file, while an **Editor** user can edit metadata and check in minor/major versions — **without** permission to delete documents or edit ACLs.

---

## Step 1: Isolate Test Document & Audit Inherited Security

1. Create an isolated test document inside `VendorInvoice` and open its **`Security`** tab in ACCE.
2. Inspect existing entries carefully:
   - Keep your Object Store **Admin group** (`P8Admins` or equivalent) intact so administrative access is never lost.
   - Verify whether broad inherited grants (such as `#AUTHENTICATED-USERS`) need removal so Viewer/Editor roles are genuinely tested.

![Document Security tab showing existing principals and permission sources](/images/ecm/lab03-document-security-acl.webp)

---

## Step 2: Add Viewer (Read-Only) in Pass #1

> [!IMPORTANT]
> **One Profile Per Call:** In ACCE's **Add Permissions** popup, every checked right applies to **all currently selected principals**. Always configure Viewer and Editor in **two separate Add Permissions calls**!

1. Click **Add Permissions** → select your **Viewer** user or group *(e.g. a dedicated test reviewer/viewer account)*.
2. Set Permission Level to **`View content`** *(Default)*.
3. Click **OK** → **Save**.

---

## Step 3: Add Controlled Editor (`Custom`) in Pass #2

1. Click **Add Permissions** a second time → select your **Editor** user or group.
2. Switch Permission Level to **`Custom`** and check **ONLY** these 6 operational rights:
   - [x] **View all properties**
   - [x] **Modify all properties**
   - [x] **View content**
   - [x] **Minor versioning**
   - [x] **Major versioning**
   - [x] **Read permissions**
3. Leave these 3 governance rights **UNCHECKED**:
   - [ ] **Delete**
   - [ ] **Modify permissions**
   - [ ] **Modify owner**

![Custom permission checkboxes for controlled Editor without Delete or Modify Permissions](/images/ecm/lab03-editor-custom-rights.webp)

4. Click **OK** → **Save**.

---

## Step 4: Live Verification Matrix (Viewer vs. Editor in ICN)

Sign in separately with both non-admin test accounts in **IBM Content Navigator** and verify every row cleanly:

| UI Action Attempted in ICN | Expected Result as **Viewer** | Expected Result as **Custom Editor** |
| :--- | :--- | :--- |
| **Open / Download PDF** | Allowed | Allowed |
| **Edit & Save Metadata Properties** | **Blocked / Disabled** | **Allowed** (`VendorName` saves) |
| **Check Out → Check In (Minor / Major)** | **Blocked / Disabled** | **Allowed** (creates `0.2` / `2.0`) |
| **Modify Security Tab (ACLs)** | **Blocked** | **Blocked** (`Modify permissions` unchecked) |
| **Delete Document** | **Blocked** | **Blocked** (`Delete` unchecked) |

Next, query across your invoice test dataset in ICN Search and ACCE SQL View in [Lab 4: Simple Search & ACCE SearchSQL →](#topic-294).

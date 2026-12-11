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
  Configure two separate Direct ACL grants on a target document: Viewer (View content)
  vs. Custom Editor (6 edit/version rights, no Delete or Modify Permissions) and test live.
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

> [!NOTE]
> **Requirement Brief:** Restrict direct ACL permissions on one isolated test document (`VendorInvoice`) so a **Viewer** can only read/download it, while a **Custom Editor** can edit metadata and create minor/major versions — **without** permission to delete the document or edit its ACLs.

---

## 1. Document ACL Target Specification (Two Separate Passes)

| Pass | Target Principal | Permission Level | Rights Enabled | Explicitly Blocked |
| :---: | :--- | :--- | :--- | :--- |
| **Keep** | Object Store Admins (`P8Admins`) | `Full Control` | All administrative rights | Never lock admins out! |
| **1** | **Viewer** user/group | **`View content`** *(Default)* | View properties + View content | Edit, Version, Delete, Modify ACL |
| **2** | **Editor** user/group | **`Custom`** *(6 rights only)* | `View all properties`, `Modify all properties`, `View content`, `Minor versioning`, `Major versioning`, `Read permissions` | **`Delete`**, **`Modify permissions`**, **`Modify owner`** |

> [!IMPORTANT]
> **Separate `Add Permissions` Calls:** ACCE applies checked rights uniformly to every principal checked in that dialog — never select Viewer and Editor in the same call.

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Applying Two-Pass Document Security in ACCE</summary>

1. Open the isolated test `VendorInvoice` document in **ACCE → `Security` tab**. Keep Admin entries intact; remove broad inherited test entries if verifying isolated denial.

![Document Security tab showing existing principals and permission sources](/images/ecm/lab03-document-security-acl.webp)

2. **Pass #1 (Viewer):** Click **Add Permissions** → select Viewer principal → keep Level = **`View content`** → **OK** → **Save**.
3. **Pass #2 (Custom Editor):** Click **Add Permissions** → select Editor principal → set Level = **`Custom`** → check ONLY the **6 rights** in Section 1 (leave **`Delete`**, **`Modify permissions`**, **`Modify owner`** unchecked) → **OK** → **Save**.

![Custom permission checkboxes for controlled Editor without Delete or Modify Permissions](/images/ecm/lab03-editor-custom-rights.webp)

</details>

---

## 2. Live Verification Acceptance Matrix (ICN Sign-In Test)

| UI Action in ICN | Expected as **Viewer** | Expected as **Custom Editor** |
| :--- | :---: | :---: |
| Open / Download PDF | **Allowed** | **Allowed** |
| Edit & Save Properties | **Blocked** | **Allowed** |
| Check Out → Check In (Minor / Major) | **Blocked** | **Allowed** (`0.2` / `2.0`) |
| Edit Security ACLs | **Blocked** | **Blocked** |
| Delete Document | **Blocked** | **Blocked** |

Next: [Lab 4: Simple Search & ACCE SearchSQL →](#topic-294)

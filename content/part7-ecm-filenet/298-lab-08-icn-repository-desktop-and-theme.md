---
id: topic-298
slug: lab-08-icn-repository-desktop-and-theme
topicNumber: 298
title: 'Lab 8: ICN Repository, Desktop & Theme'
part: 'Part 7: ECM & FileNet'
sectionNumber: 6
sectionTitle: Hands-On FileNet P8 Labs (1–10)
versionBadge: Lab 08
difficulty: Intermediate
readingTime: 5 min read
shortDescription: >-
  Spec blueprint for ICN Administration Phases 1–4: inspect reference config, create
  alphanumeric Repository (Connect/Log In), assemble Desktop, and apply HEX Theme + Logo.
prerequisites:
  - 'Lab 7: Multi-Class Search in Navigator'
  - 'ICN Repositories, Desktops & Themes'
object: ICN Desktop Configuration
action: Build Branded Portal
commandName: ICN Administration
synonyms:
  - Lab 8 FileNet
  - Alphanumeric ID rule
  - Connect Log In Repository
  - Base64 logo 1614 limit
  - '#14365D #2E86AB theme'
---

# Lab 8: ICN Repository, Desktop & Theme

> [!NOTE]
> **Requirement Brief:** Build an isolated, branded **IBM Content Navigator Desktop** (`?desktop=FINANCE01`) across 4 Phases without writing Java: inspect reference server values → wire a new **Repository** (`Connect` + `Log In`) → assemble a **Desktop** → design a custom **Theme** (`#14365D` banner, `#2E86AB` buttons, optional logo `< 1,614` chars Base64).

---

## 1. Repository Specification (`Phase 1 & 2`)

| Setting | Specification | Validation Rule / Tip |
| :--- | :--- | :--- |
| **Type** | `FileNet Content Manager` | — |
| **Repository ID** | **Alphanumeric ONLY** *(e.g. `FINREPO01`)* | **No underscores `_` or spaces** (ICN rejects `_` live) |
| **Server URL & Object Store** | Copy exact `.../wsi/FNCEWS40MTOM` & OS Symbolic Name from existing reference repo | Tested via **Connect → Log In** popup |
| **Post-Connect Check** | Confirm **`Browse`** and **`Search`** config tabs unlock | Order `Details` / `Magazine` view columns → **Save and Close** |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Phase 1–2 Reference Inspection &amp; Repository Connect</summary>

1. Open **ICN Administration → Repositories** and read your existing working FileNet repository to verify exact **Server URL** and **Object Store** values (and inspect the reference Desktop's `Authentication Repository` and Layout features).

![Existing ICN Repository connection details in Administration view](/images/ecm/lab08-existing-repo-connection.webp)

2. Click **New Repository → FileNet Content Manager**, type an **Alphanumeric-ONLY ID**, fill Server URL / Object Store, and click **Connect → Log In**.

![ICN Repository ID alphanumeric-only validation rule](/images/ecm/lab08-repo-id-alphanumeric-rule.webp)

![ICN New Repository Connect Log In popup dialog](/images/ecm/lab08-repo-connect-login.webp)

3. Confirm **`Browse`** and **`Search`** tabs unlock with live Object Store properties, then **Save and Close**.

![Unlocked Browse and Search tabs confirming live Object Store connection](/images/ecm/lab08-repo-browse-unlocked.webp)

</details>

---

## 2. Desktop Specification (`Phase 3`)

| Field | Configured Value | Notes |
| :--- | :--- | :--- |
| **Desktop ID** | **Alphanumeric ONLY** *(e.g. `FINANCE01`)* | Launches at `/navigator/?desktop=FINANCE01` |
| **Authentication Repository** | `FINREPO01` *(new repo)* | Add to **Selected Repositories** (Default) |
| **Layout → Displayed Features** | **`Home`**, **`Browse`**, **`Search`**, **`Simple Search`** | Matches reference workspace capabilities |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Phase 3 New Desktop &amp; BEFORE Baseline</summary>

1. Open **Desktops → New Desktop**, set Alphanumeric ID, assign `Authentication Repository`, move your repo into **Selected Repositories**, and enable **`Home`**, **`Browse`**, **`Search`**, **`Simple Search`** on Layout.

![ICN Desktop Layout tab selecting Home, Browse, Search, and Simple Search](/images/ecm/lab08-desktop-features-layout.webp)

2. Save and open `?desktop=<YourDesktopID>` to confirm the plain unbranded baseline works before applying your Theme.

![Unbranded new ICN desktop baseline BEFORE applying custom Theme](/images/ecm/lab08-unbranded-desktop-before.webp)

</details>

---

## 3. Custom Theme & Banner Logo Specification (`Phase 4`)

| Palette / Element | Target Value | Notes |
| :--- | :--- | :--- |
| **Theme ID & Style** | Alphanumeric ID *(e.g. `FINTHEME01`)*, Style = `Default` | — |
| **Color 1 (Banner Background)** | **`#14365D`** *(Navy)* | Set under **Banner Elements → Background color** |
| **Color 2 (Buttons & Links)** | **`#2E86AB`** *(Steel Teal)* | Set under **Buttons and Links → Color** |
| **Color 3 (Banner Text & Icons)** | **`#FFFFFF`** *(White)* | Crisp contrast against navy header |
| **Optional Banner Logo URL** | External CDN URL **or** tiny PNG `data:image/png;base64,...` | **Max length trap:** field silently truncates above **`~1,614` chars** (`< 1 KB` PNG only!) |
| **Desktop Appearance Wiring** | Set **Application Name** + select **Theme** → **Save** | Remember: UI isolation only, Object Store & ACLs remain shared |

<details data-type="steps">
<summary>Step-by-Step Guide &amp; Screenshots — Phase 4 Custom Theme, Base64 Logo &amp; AFTER Verification</summary>

1. Open **Themes → New Theme**, add `#14365D`, `#2E86AB`, and `#FFFFFF` swatches, assign **Banner Elements** and **Buttons and Links**, and optionally add a `< 1,614`-char Base64 logo URL.

![ICN Theme color palette HEX swatches configuration](/images/ecm/lab08-theme-color-palette.webp)

![ICN Theme banner elements styling configuration](/images/ecm/lab08-theme-banner-elements.webp)

![Base64 data URL banner logo entry within ICN length bounds](/images/ecm/lab08-base64-logo-url.webp)

2. Open your **Desktop → Appearance tab**, enter an **Application Name**, choose your Theme, **Save**, reload the Desktop URL, and test **`Browse`** + **`Search`**.

![Live branded ICN Desktop displaying navy banner and custom title AFTER theme](/images/ecm/lab08-branded-desktop-after.webp)

![Browse feature verified working under custom branded desktop theme](/images/ecm/lab08-branded-browse-verify.webp)

</details>

Next: [Lab 9: Serial Number Event Action & Subscription →](#topic-299)

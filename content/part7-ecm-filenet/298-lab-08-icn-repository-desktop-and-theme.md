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
readingTime: 6 min read
shortDescription: >-
  Complete all 4 ICN Admin phases: inspect reference desktop, create an alphanumeric
  Repository (Connect & Log In), build a Desktop, and apply a custom HEX Theme + Logo.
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

**Goal:** Configure an independent branded **IBM Content Navigator** workspace end-to-end across **4 Phases**: inspect existing reference values → create & connect a new Repository → assemble a new Desktop → design and apply a custom Theme (`#14365D` banner + `#2E86AB` buttons) and optional compressed Banner Logo.

---

## Phase 1: Inspect the Reference Environment (Read-Only)

1. Open **ICN Administration** → **Repositories** and inspect your existing working FileNet repository to note its exact **Server URL (`.../wsi/FNCEWS40MTOM`)** and **Object Store Symbolic Name**.

![Existing ICN Repository connection details in Administration view](/images/ecm/lab08-existing-repo-connection.webp)

2. Open an existing working desktop (check **Authentication Repository** and **Layout → Displayed features**: **`Home`**, **`Browse`**, **`Search`**, **`Simple Search`**) so your new desktop inherits proven settings.

---

## Phase 2: Create & Connect the New Repository

1. Open **Repositories → New Repository → FileNet Content Manager**.
2. Enter a human **Display name**, then set a strictly **Alphanumeric-ONLY ID** *(no underscores `_` or spaces — ICN validates this live!)*:

![ICN Repository ID alphanumeric-only validation rule](/images/ecm/lab08-repo-id-alphanumeric-rule.webp)

3. Fill **Server URL** and **Object store**, click **Connect**, and enter credentials in the **Log In** popup:

![ICN New Repository Connect Log In popup dialog](/images/ecm/lab08-repo-connect-login.webp)

4. Once connected, **`Browse`** and **`Search`** tabs unlock automatically with live Object Store properties ready to arrange → click **Save and Close**:

![Unlocked Browse and Search tabs confirming live Object Store connection](/images/ecm/lab08-repo-browse-unlocked.webp)

---

## Phase 3: Create the New Desktop & Capture Baseline (`BEFORE`)

1. Open **Desktops → New Desktop**:
   - **General tab:** Enter Name and **Alphanumeric-ONLY ID** (`FINANCE01`); select your new Repository as **Authentication Repository**.
   - **Repositories tab:** Add your Repository to **Selected Repositories** (default).
   - **Layout tab:** Enable **`Home`**, **`Browse`**, **`Search`**, and **`Simple Search`**.

![ICN Desktop Layout tab selecting Home, Browse, Search, and Simple Search](/images/ecm/lab08-desktop-features-layout.webp)

2. Open `https://<host>:<port>/navigator/?desktop=FINANCE01` — notice the plain unbranded stock header before applying your custom Theme (`BEFORE` baseline):

![Unbranded new ICN desktop baseline BEFORE applying custom Theme](/images/ecm/lab08-unbranded-desktop-before.webp)

---

## Phase 4: Build Custom Theme, Brand Header & Verify (`AFTER`)

1. Open **Themes → New Theme** (alphanumeric Theme ID, `Theme style = Default`).
2. Add your Color Palette HEX swatches (for example **`#14365D`** navy banner, **`#2E86AB`** accent buttons/links, **`#FFFFFF`** crisp white banner text/icons):

![ICN Theme color palette HEX swatches configuration](/images/ecm/lab08-theme-color-palette.webp)

3. Under **Banner Elements**, assign `#14365D` to **Background color** and `#FFFFFF` to **Text / Icon color**; under **Buttons and Links**, assign `#2E86AB`:

![ICN Theme banner elements styling configuration](/images/ecm/lab08-theme-banner-elements.webp)

4. *(Optional Banner Logo):* Paste a tiny `< 1 KB` PNG as a `data:image/png;base64,...` URI (keep well below ICN's **`~1,614`-character truncation limit**!) or use a hosted CDN image URL:

![Base64 data URL banner logo entry within ICN length bounds](/images/ecm/lab08-base64-logo-url.webp)

5. Open your **Desktop → Appearance tab**, enter an **Application Name**, select your new **Theme**, click **Save**, then reload `?desktop=FINANCE01`:
   - Verify the branded top banner, logo, **`Browse`** tree, and **`Search`** tab all operate normally under the new look:

![Live branded ICN Desktop displaying navy banner and custom title AFTER theme](/images/ecm/lab08-branded-desktop-after.webp)

![Browse feature verified working under custom branded desktop theme](/images/ecm/lab08-branded-browse-verify.webp)

> [!NOTE]
> Reminder: files viewed or uploaded on `?desktop=FINANCE01` still live inside the **same shared Object Store** — Desktops isolate UI experience, while ACLs enforce data security.

Ready to automate backend document properties in Java? Continue to [Lab 9: Serial Number Event Action & Subscription →](#topic-299).

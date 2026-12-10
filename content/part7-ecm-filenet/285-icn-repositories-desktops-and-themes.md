---
id: topic-285
slug: icn-repositories-desktops-and-themes
topicNumber: 285
title: ICN Repositories, Desktops & Themes
part: 'Part 7: ECM & FileNet'
sectionNumber: 4
sectionTitle: 'Search, SearchSQL & Content Navigator'
versionBadge: IBM Content Navigator
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Configure dedicated ICN Repositories, branded Desktops, and custom Themes while
  understanding Base64 logo URL length caps and real security isolation boundaries.
prerequisites:
  - 'ICN Search Templates & Multi-Class Search'
object: ICN Desktop & Theme
action: Brand Workspace
commandName: Administration > Desktops
synonyms:
  - ICN Repository
  - ICN Desktop
  - ICN Theme
  - Base64 logo truncation
  - URL ?desktop=
---

# ICN Repositories, Desktops & Themes

Departments often ask for a branded Finance portal (`?desktop=FINANCE01`) with a focused sidebar, custom color palette, and company logo — separate from IT or HR portals.

IBM Content Navigator solves this cleanly through **Repositories**, **Desktops**, and **Themes**.

---

## Core Admin Building Blocks

| Admin Object | What It Configures | Naming Rule |
| :--- | :--- | :--- |
| **Theme** | Top banner color, brand accent, menu colors, logo image (`Desktop Banner Logo URL`) | Can be copied or created fresh |
| **Repository** | Connection pointing ICN to a specific FileNet **Domain URL** and **Object Store** | **Alphanumeric ONLY** (`FINANCE_REPO` fails validation!) |
| **Desktop** | Combines 1+ Repositories + a **Theme** + enabled Features (`Browse`, `Search`, `Favorites`, `Work`) | **Alphanumeric ONLY** (`FINANCE01` -> `?desktop=FINANCE01`) |

---

## Desktops Do NOT Provide Data Isolation

> [!WARNING]
> **Branding Is Not a Security Boundary:** Creating a brand-new ICN Repository pointing to the same Object Store and binding it to a Finance Desktop **only changes the UI presentation**. Both desktops expose the **exact same files, Document Classes, and ACLs**! Real data isolation requires Object Store ACLs or separate Object Stores.

---

## Theme Banner Logo Gotcha (`~1,614` Character Cap)

ICN lets you paste either a hosted image URL or an inline **`data:image/png;base64,...`** string directly into **Custom Banner Logo URL**:
- **Watch out for silent truncation!** In standard ICN Theme fields, very long Base64 strings get silently cut off near **`~1,614` characters**, rendering a broken image icon on the desktop banner.
- **Solution:** Either host the logo PNG on the web server/CDN and use a clean URL, or optimize a tiny badge PNG (`< 1 KB` compressed) before Base64-encoding so the full `data:image/png;base64,...` fits well inside the limit.

Apply everything in this section in [Lab 8: ICN Repository, Desktop & Theme →](#topic-298). Next, step into backend automation and Java development with [Events, Subscriptions & Event Actions →](#topic-286).

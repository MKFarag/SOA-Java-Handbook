---
id: topic-131
slug: ace-first-time-launch
topicNumber: 135
title: "ACE Toolkit Setup, Workspace, and Workbench Panels"
part: 'Part 5: ACE & MQ'
sectionNumber: 2
sectionTitle: 'ACE Toolkit, Applications, Libraries & Policies'
sectionDescription: "ACE Toolkit setup and workbench panels, Application projects, Static vs Shared Libraries, Subflows, and Policy Projects."
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Launch ACE Toolkit, choose a workspace, and navigate the 4 main panels in the Integration Development perspective."
object: "ACE Toolkit"
action: "Launch & Navigate"
commandName: "ACE Toolkit & Panels"
synonyms:
  - "ace toolkit first time"
  - "workspace launcher"
  - "welcome screen"
  - "ibm app connect toolkit"
  - "application development pane"
  - "properties view"
  - "integration explorer"
  - "toolkit layout"
---
# ACE Toolkit Setup, Workspace, and Workbench Panels
IBM App Connect Enterprise (ACE) Toolkit is the Eclipse-based desktop IDE where you design message flows, build visual data maps, edit ESQL, and package BAR archives for deployment.

![ACE Toolkit Workspace Launcher asking you to pick a workspace folder](/images/ace/toolkit-workspace-launcher.png)

---

## Step 1: Pick a Workspace and Dismiss Welcome

1. Open **IBM App Connect Enterprise Toolkit** from the Start Menu.
2. In **Workspace Launcher**, accept the default folder or click **Browse...** to pick a short path without spaces (`<WorkspacePath>`), then click **Launch**.
3. On a new workspace, click **Go to IBM App Connect Enterprise Toolkit** (or close the **Welcome** tab).

![ACE Toolkit Welcome screen with Go to IBM App Connect Enterprise Toolkit button](/images/ace/toolkit-welcome-page.png)

> [!NOTE]
> A **workspace** is the local folder storing your Applications, Libraries, and Message Flows (**File -> Switch Workspace** lets you switch anytime). You can build flows and ESQL before starting a runtime Integration Server.

---

## Step 2: Navigate the 4 Core Workbench Panels

You spend almost all your time in four panels inside the **Integration Development** perspective:

![ACE Toolkit Integration Development perspective showing the 4 main panels](/images/ace/toolkit-integration-development.png)

| Panel | Location | Purpose |
| :--- | :--- | :--- |
| **1. Application Development** | Top-Left | Browse Applications, Libraries, Message Flows (`.msgflow`), Maps (`.map`), and ESQL files |
| **2. Editor / Flow Canvas** | Center | Drag nodes, wire terminals, and edit ESQL or JSON/XML schemas |
| **3. Properties** | Bottom | Configure the selected node (queue name, HTTP URL path, domain parser, ESQL module) |
| **4. Integration Explorer** | Bottom-Left | Connect to local or remote Integration Nodes and Integration Servers to deploy and inspect status |

---

## Problems Tab & Resetting Layout

- **Problems tab** (next to Properties): **Red X** indicates a missing required field (`*`) or ESQL syntax error that blocks deployment; **Yellow triangle** is a non-blocking warning.
- **Lost a panel?** Click **Window -> Perspective -> Reset Perspective... -> Yes**.
- **Click behavior:** Single-click a node to edit **Properties**; double-click **Compute** or **Mapping** to open its ESQL or visual map in the center editor.

---

**Next:** [Create an ACE Application Project →](#topic-135)

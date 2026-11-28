---
id: topic-174
slug: mqsiprofile-and-command-console
topicNumber: 133
title: "Initialize ACE CLI Environment and Fix 'mqsi' Not Recognized (mqsiprofile)"
part: 'Part 5: ACE & MQ'
sectionNumber: 1
sectionTitle: 'ACE & MQ Architecture & Environment'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Load the ACE CLI environment with mqsiprofile (CMD, PowerShell, Linux, or ACE Console) and resolve 'mqsi' command not found errors."
object: "ACE CLI Environment"
action: "Initialize & Troubleshoot CLI"
commandName: "mqsiprofile"
synonyms:
  - "mqsiprofile"
  - "ace command console"
  - "ibm app connect enterprise console"
  - "initialize ace environment"
  - "mqsilist is not recognized"
  - "mqsistart command not found"
  - "powershell mqsiprofile"
  - "path fix ace"
  - "mqsi not recognized"
---
# Initialize ACE CLI Environment and Fix 'mqsi' Not Recognized (mqsiprofile)
Every ACE CLI command (`mqsilist`, `mqsistart`, `mqsideploy`, `ibmint`) only works **after** your shell loads IBM's `mqsiprofile` paths and environment variables.

If typing `mqsilist` prints `'mqsilist' is not recognized as an internal or external command` (Windows) or `command not found` (Linux), nothing is broken — `mqsiprofile` simply has not been loaded in that terminal session yet.

---

## Initialize by Shell Environment

| Shell / Environment | Setup Command / Action |
| :--- | :--- |
| **Windows Start Menu (Easiest)** | Open **IBM App Connect Enterprise 12.x -> IBM App Connect Enterprise Console** (`mqsiprofile` loads automatically) |
| **Windows CMD** | `"C:\Program Files\IBM\ACE\12.0.x.x\server\bin\mqsiprofile.cmd"` |
| **Windows PowerShell** | PowerShell cannot source `.cmd` directly — launch CMD inside PowerShell: `cmd /k "C:\Program Files\IBM\ACE\12.0.x.x\server\bin\mqsiprofile.cmd"` |
| **Linux / Container / WSL** | `. /opt/ibm/ace-12/server/bin/mqsiprofile` *(notice the leading dot + space)* |

> [!TIP]
> On Linux, the leading `. ` *(dot space)* is mandatory so variables load into **your current shell** rather than disappearing in a child subshell.

---

## Verify the CLI Environment

```bash
mqsilist -v
```

<details data-type="output">
<summary>Expected Output Once Loaded</summary>

```text
MQSI_VERSION 12.0.11.0
BIP8071I: Successful command completion.
```

</details>

> [!WARNING]
> Do **not** edit Windows global System `PATH` to mix different ACE versions (such as v11 and v12). Always initialize each shell via the ACE Console or `mqsiprofile`.

---

**Next:** [Start and Stop IBM MQ and ACE in Sequence (strmqm, mqsistart) →](#topic-176)

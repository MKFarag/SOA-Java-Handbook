---
id: topic-186
slug: independent-integration-server
topicNumber: 164
title: "Independent Integration Servers and server.conf.yaml Configuration"
part: 'Part 5: ACE & MQ'
sectionNumber: 7
sectionTitle: 'Integration Nodes & Integration Servers'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Create and launch a standalone Independent Integration Server with mqsicreateworkdir and IntegrationServer, and configure it via server.conf.yaml."
object: "Independent Integration Server"
action: "Create, Run & Configure"
commandName: "mqsicreateworkdir, IntegrationServer & server.conf.yaml"
synonyms:
  - "independent integration server"
  - "mqsicreateworkdir"
  - "integrationserver command"
  - "docker standalone ace server"
  - "server.conf.yaml"
  - "restAdminListener port 7600"
  - "defaultQueueManager ace yaml"
  - "overrides server.conf.yaml"
---
# Independent Integration Servers and server.conf.yaml Configuration
In ACE 12, you can run a lightweight, standalone **Independent Integration Server** from a directory with **`mqsicreateworkdir`** and **`IntegrationServer`** — no Integration Node required — and configure it via **`server.conf.yaml`**.

---

## Step 1: Create Work Directory & Launch Server

```bash
# 1. Create working directory structure (config/, overrides/, run/, server.conf.yaml)
mqsicreateworkdir <WorkDirPath>

# 2. Launch standalone IntegrationServer process
IntegrationServer --name <IntegrationServerName> --work-dir <WorkDirPath>
```

<details data-type="output">
<summary>Expected Directory & Startup Output</summary>

```text
mqsicreateworkdir: Copying sample server.conf.yaml to <WorkDirPath>
  config/
  overrides/
  run/          <-- Drop .bar files or deployed apps here!
  server.conf.yaml

BIP1990I: Integration server '<IntegrationServerName>' starting initialization; version '12.0.11.0'
BIP2866I: IBM App Connect Enterprise administration security is inactive.
BIP1991I: Integration server has finished initialization.
```

</details>

| Feature | Independent Server | Node-Managed Server |
| :--- | :--- | :--- |
| Needs `mqsicreatebroker`? | **No** | Yes |
| Docker / Kubernetes ready? | **Yes — standard pattern** | Rarely used in containers |
| Connect in Toolkit | **Integration Servers -> Connect** (`localhost:7600`) | Auto-listed under Integration Node |

> [!TIP]
> `IntegrationServer` stays attached to your terminal — press **Ctrl+C** to shut it down cleanly.

---

## Step 2: Configure `server.conf.yaml`

Every ACE 12 Integration Server reads settings from `<work-dir>/server.conf.yaml` (and `overrides/server.conf.yaml`):

```yaml
restAdminListener:
  port: 7600                  # Web UI & mqsideploy / Toolkit admin port

defaultQueueManager: '<QueueManagerName>'  # Default local MQ Queue Manager if node omits one

ResourceManagers:
  HTTPConnector:
    ListenerPort: 7800        # Default port for HTTPInput nodes
  JVM:
    jvmMaxHeapSize: 536870912 # 512 MB max JVM heap
```

### Strict YAML Configuration Rules

1. **Always use SPACES (2 spaces), never TAB characters** — a single Tab breaks YAML parsing and prevents server startup.
2. Place custom overrides in **`overrides/server.conf.yaml`** (only the changed keys) so IBM preserves your overrides across fixpack upgrades.
3. Restart `IntegrationServer` after editing `server.conf.yaml` for changes to take effect.

---

**Next Section — BAR Packaging, Deployment & Runtime Control:** [BAR Packaging, Inspection, and Environment Overrides (ibmint package, mqsireadbar, mqsiapplybaroverride) →](#topic-188)

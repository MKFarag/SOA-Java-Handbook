---
id: topic-188
slug: bar-packaging-and-ibmint
topicNumber: 165
title: "BAR Packaging, Inspection, and Environment Overrides (ibmint package, mqsireadbar, mqsiapplybaroverride)"
part: 'Part 5: ACE & MQ'
sectionNumber: 8
sectionTitle: 'BAR Packaging, Deployment & Runtime Control'
sectionDescription: "Package, inspect, override, and deploy BAR files, control running flows, reload credentials, and ACE CLI quick reference."
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Package Applications, Libraries, and Policies into BAR files (Toolkit or ibmint package), inspect keys with mqsireadbar, and apply overrides with mqsiapplybaroverride."
object: "BAR Archive"
action: "Package, Inspect & Override"
commandName: "ibmint package, mqsireadbar & mqsiapplybaroverride"
synonyms:
  - "bar file ace"
  - "ibmint package"
  - "mqsicreatebar"
  - "bar editor prepare"
  - "mqsireadbar"
  - "mqsiapplybaroverride"
  - "bar editor manage configure"
  - "override queue name bar file"
---
# BAR Packaging, Inspection, and Environment Overrides (ibmint package, mqsireadbar, mqsiapplybaroverride)
A **BAR (Broker Archive)** is a `.bar` zip package containing compiled flows, ESQL, schemas, and maps. Build BARs via the Toolkit or `ibmint package`, inspect keys with `mqsireadbar`, and swap environment values with `mqsiapplybaroverride`.

![Toolkit BAR Editor Prepare tab selecting Applications and Shared Libraries to build a .bar file](/images/ace/bar-editor-prepare.png)

---

## 1. Build a BAR File

### Option A: Toolkit (GUI)
1. Right-click in **Application Development -> New -> BAR file**, name it `<BarFileName>.bar`, and click **Finish**.
2. Check the Applications, Shared Libraries, or Policy Projects to include, then click **Build and Save**.

### Option B: Terminal / CI/CD (`ibmint package`)
```bash
ibmint package --input-path <WorkspacePath> --output-bar-file <BarFilePath> --project <ApplicationName>
```

<details data-type="output">
<summary>Expected Output</summary>

```text
BIP15201I: Packaging project '<ApplicationName>' into bar file '<BarFilePath>'.
BIP8071I: Successful command completion.
```

</details>

> [!TIP]
> `ibmint package` (ACE v12+) compiles directly from Git source in headless CI/CD pipelines (Jenkins/GitHub Actions) without launching Eclipse.

---

## 2. Inspect Configurable Properties (`mqsireadbar`)

![BAR Editor Manage & Configure tab showing configurable node properties inside a BAR file](/images/ace/bar-editor-manage-mq.png)

```bash
mqsireadbar -b <BarFilePath> -r
```

<details data-type="output">
<summary>Expected Output</summary>

```text
BIP1052I: Reading Broker Archive using runtime integration node or server.
<ApplicationName>.appzip:
  <MessageFlowName>.msgflow:
    MQInput#queueName = <InputQueueName>
    MQOutput#queueName = <OutputQueueName>
BIP8071I: Successful command completion.
```

</details>

---

## 3. Override Values per Environment (`mqsiapplybaroverride`)

Create `<OverridePropertiesFile>.properties` with the exact keys shown by `mqsireadbar`:

```properties
<MessageFlowName>#MQInput.queueName=UAT.<InputQueueName>
<MessageFlowName>#MQOutput.queueName=UAT.<OutputQueueName>
```

Stamp a target-environment BAR copy:

```bash
mqsiapplybaroverride -b <BarFileName>.bar -p <OverridePropertiesFile>.properties -o <TargetEnvBarFile>.bar
```

> [!TIP]
> For MQ server connection endpoints, prefer an **[`MQEndpoint` Policy Project](#topic-170)**; use `mqsiapplybaroverride` for queue names, additional thread instances, or HTTP URL paths.

---

**Next:** [Deploy and Remove BAR Applications (mqsideploy) →](#topic-190)

---
id: topic-161
slug: fileinput-node
topicNumber: 158
title: "File Nodes: FileInput, FileOutput, and FileRead"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport & Integration Nodes (MQ, HTTP & File)'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Poll folders with FileInput, write and stage files with FileOutput (Finish File), and read lookup files mid-flow with FileRead."
object: "File Nodes"
action: "Poll, Write & Read Files"
commandName: "FileInput, FileOutput & FileRead"
synonyms:
  - "fileinput node ace"
  - "record detection"
  - "input directory"
  - "archive folder ace"
  - "fileoutput node ace"
  - "fileread node"
  - "finish file terminal"
  - "write file in ace"
---
# File Nodes: FileInput, FileOutput, and FileRead
ACE provides **`FileInput`** to poll directories and trigger flows from incoming files, **`FileOutput`** to write files to disk, and **`FileRead`** to read a lookup file mid-flow.

---

## 1. `FileInput`: Poll a Directory and Split Records

| Tab | Property | Example | Why It Matters |
| :--- | :--- | :--- | :--- |
| **Basic** | **Input directory *** | `<InputDirectory>` | Folder ACE polls for incoming files |
| **Basic** | **File name or pattern** | `*.csv` or `orders_*.xml` | Pattern filter for target files |
| **Basic** | **Action on successful processing** | `Move to Archive Subdirectory` | Prevents infinite re-processing of completed files |
| **Records and Elements** | **Record detection** | `Whole File` / `Delimited (Line)` / `Parsed Record` | Splits large CSV/XML batch files into one flow run per record |

ACE automatically manages working subdirectories inside your **Input directory**:
- `mqsitransitin/` — file currently locked and in progress
- `mqsiarchive/` — completed files moved here safely
- `mqsibackout/` — files that threw an unhandled error

> [!WARNING]
> Always set **Action on successful processing** to **Move to Archive** or **Delete**, and avoid pointing multiple servers at the same `Input directory` without **File -> Locking / FTP** configured.

---

## 2. `FileOutput`: Write Files (and Batch Staging)

![FileOutput Basic properties showing Directory and File name or pattern](/images/ace/fileoutput-node-properties.png)

| Property | Example | Effect |
| :--- | :--- | :--- |
| **Directory *** | `<OutputDirectory>` | Output folder path |
| **File name or pattern *** | `report_%u.json` | Output filename (`%u` inserts a unique ID) |
| **Mode for writing to file** | `Write directly` or `Stage in mqsitransit and move on Finish File` | Use staging when appending split records into one output file |

When a `FileInput` splits 500 records into one combined output file, wire **`FileInput.End of Data` -> `FileOutput.Finish File`** so ACE finalizes the staged file in `mqsitransit/` and moves it to `<OutputDirectory>`.

> [!TIP]
> Override destination folder or filename per message using `OutputLocalEnvironment.Destination.File.Directory` and `OutputLocalEnvironment.Destination.File.Name`.

---

## 3. `FileRead`: Read a File Mid-Flow

Use **`FileRead`** inside an existing HTTP or MQ flow to load a static lookup file mid-flight:
- Wire `In` -> reads the configured file and emits its payload on `Out`.
- Wire `No Match` to handle missing files cleanly without crashing the flow.

---

**Next Section — ACE–IBM MQ Connectivity:** [MQ Transport Modes and Direct Queue Manager Connectivity (LOCAL vs CLIENT, -q) →](#topic-168)

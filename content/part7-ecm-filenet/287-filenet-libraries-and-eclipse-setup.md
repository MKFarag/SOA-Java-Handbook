---
id: topic-287
slug: filenet-libraries-and-eclipse-setup
topicNumber: 287
title: FileNet Libraries & Eclipse Setup
part: 'Part 7: ECM & FileNet'
sectionNumber: 5
sectionTitle: 'Automation, Libraries & Java API'
versionBadge: FileNet Java API
difficulty: Intermediate
readingTime: 4 min read
shortDescription: >-
  Direct Google Drive links to official FileNet JARs (Jace.jar, log4j, xlxpScanner),
  which JARs are compile-only vs. runtime-required, and Eclipse / javac / Maven setup.
prerequisites:
  - 'Events, Subscriptions & Event Actions'
object: FileNet Client Libraries
action: Configure Build Path
commandName: Jace.jar Classpath
synonyms:
  - Jace.jar
  - log4j-1.2.17.jar
  - xlxpScanner.jar
  - xlxpScannerUtils.jar
  - FileNet JAR download
  - Eclipse Build Path
---

# FileNet Libraries & Eclipse Setup

To compile a FileNet Event Action or standalone Content Engine Java client, your project needs IBM FileNet's official client JAR files on the compile classpath.

---

## Direct Google Drive Download Links

All four archived FileNet P8 libraries live in the shared ECM Libraries folder:

- **Google Drive Libraries Folder:** [Open FileNet `Libraries` Folder on Drive](https://drive.google.com/drive/folders/1_VAi7iFeYX6xzArcirwyBZHp_ueXsNpr)

| Archive on Drive | Extracted JAR | Size | Direct Link |
| :--- | :--- | :--- | :--- |
| `Jace.jar.zip` | `Jace.jar` | 3.30 MB | [Download `Jace.jar.zip`](https://drive.google.com/file/d/1t3lFsnoNVVcdc1FqwtAdF3Wvw_B7n2le/view?usp=drivesdk) |
| `log4j-1.2.17.jar.zip` | `log4j-1.2.17.jar` | 490 KB | [Download `log4j-1.2.17.jar.zip`](https://drive.google.com/file/d/12q18Bs6Fj0s90-b1daMFevkwDo40iec2/view?usp=drivesdk) |
| `xlxpScanner.jar.zip` | `xlxpScanner.jar` | 362 KB | [Download `xlxpScanner.jar.zip`](https://drive.google.com/file/d/1BiRSBEgmHnS4FB8R_pRL37yDLyaw2qO3/view?usp=drivesdk) |
| `xlxpScannerUtils.jar.zip` | `xlxpScannerUtils.jar` | 414 KB | [Download `xlxpScannerUtils.jar.zip`](https://drive.google.com/file/d/1XL8mXryvjo8d4pJjQ2fCpXiCZ97NSylc/view?usp=drivesdk) |

> [!NOTE]
> **Archive Tip:** Note that `.jar` files are standard ZIP archives underneath — after downloading from Drive, rename or unzip each `.jar.zip` so Eclipse sees standard `.jar` filenames (for example `Jace.jar`, `log4j-1.2.17.jar`). Do **not** unzip `Jace.jar` into loose `.class` folders.

---

## Which JARs Do You Actually Need?

Your classpath depends on whether your Java class runs **inside Content Platform Engine** (as an Event Action) or **outside CPE** (standalone microservice / CLI batch job):

| Library | CPE Event Action *(Server-Side)* | Standalone Java Client *(CEWS / EJB Remote)* | Why |
| :--- | :---: | :---: | :--- |
| **`Jace.jar`** | **Compile-only** *(never package inside Code Module!)* | **Required at Compile + Runtime** | Core FileNet Content Engine classes (`Factory`, `Document`, `EventActionHandler`, `SearchSQL`) |
| **`log4j-1.2.17.jar`** | Optional *(provided at runtime if used)* | Required by legacy FileNet client stacks | Clean structured logging (`Logger.getLogger(...)`) instead of `System.out` |
| **`xlxpScanner.jar`** | Not needed | **Required for CEWS XML runtime** | IBM StAX XML parser used by `Jace.jar` over Content Engine Web Services (`.../wsi/FNCEWS40MTOM`) |
| **`xlxpScannerUtils.jar`** | Not needed | **Required for CEWS XML runtime** | Companion XML scanner utilities required alongside `xlxpScanner.jar` |

> [!CAUTION]
> **Never Bundle `Jace.jar` Inside Your Event Action Code Module!** CPE already hosts its own exact runtime version of `Jace.jar`. Uploading a duplicate `Jace.jar` or `log4j.jar` inside a Code Module causes classloader conflicts and bloats your Object Store DB. Package **only** your own `com/.../*.class` files!

---

## 3 Ways to Wire Libraries Into Your Project

### Option A: Eclipse IDE (Fastest for Labs 9 & 10)
1. Create a folder `lib/` inside your Java project and drop the extracted `.jar` files into `lib/`.
2. Right-click Project → **Build Path** → **Configure Build Path** → **Libraries** tab → **Add External JARs...** (or **Add JARs...** from `lib/`).
3. Select `Jace.jar` (plus `log4j-1.2.17.jar`, `xlxpScanner.jar`, `xlxpScannerUtils.jar`), then click **Apply and Close**.
4. To export a Code Module JAR for ACCE: Right-click project → **Export** → **Java > JAR file** → select **ONLY `src/`** (uncheck `lib/`).

### Option B: CLI (`javac` + `jar`) — Zero IDE Needed

```bash
# 1. Compile your Event Action handler against Jace.jar & log4j (JDK 8 bytecode target recommended for CPE)
javac --release 8 -cp "lib/Jace.jar:lib/log4j-1.2.17.jar" -d out src/com/enterprise/filenet/events/SerialNumberHandler.java

# 2. Package ONLY your compiled classes into a lean Code Module JAR
jar cvf SerialNumberHandler.jar -C out .
```

*(On Windows PowerShell or CMD, replace `:` with `;` inside `-cp`: `"lib\Jace.jar;lib\log4j-1.2.17.jar"`.)*

### Option C: Maven (`pom.xml` Local Install)
Install `Jace.jar` into your local `~/.m2` repository once, then reference it with `<scope>provided</scope>` for Event Actions so `mvn package` excludes it automatically:

```bash
mvn install:install-file -Dfile=lib/Jace.jar -DgroupId=com.ibm.filenet -DartifactId=jace -Dversion=5.7.0 -Dpackaging=jar
```

Next, examine the anatomy of an upgraded, production-ready `EventActionHandler` vs. the minimal original lab skeleton in [EventActionHandler Java Anatomy →](#topic-288).

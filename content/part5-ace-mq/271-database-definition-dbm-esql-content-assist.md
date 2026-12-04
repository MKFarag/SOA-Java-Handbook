---
id: topic-271
slug: database-definition-dbm-esql-content-assist
topicNumber: 271
title: "Database Definitions (.dbm), Data Design Projects & ESQL Content Assist (Ctrl+Space)"
part: 'Part 5: ACE & MQ'
sectionNumber: 11
sectionTitle: 'Database Connectivity (SQL Server, ODBC & JDBC)'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 5 min read
shortDescription: "Set up an ACE Toolkit JDBC connection (jre8), create a Database Definition (.dbm) inside a Data Design Project, link it to your Application, and enable ESQL Ctrl+Space Content Assist."
object: "Database Definition (.dbm)"
action: "Configure Design-Time Metadata & Content Assist"
commandName: "Database Definition (.dbm) & Ctrl+Space"
synonyms:
  - "database definition ace"
  - "dbm file ace"
  - "data design project ace"
  - "data source explorer sql server"
  - "esql content assist ctrl space"
  - "database autocomplete esql"
  - "mssql-jdbc jre8 ace 12"
  - "manage included projects dbm"
  - "unresolvable database table reference"
  - "dbmbuilder ace toolkit"
---
# Database Definitions (`.dbm`), Data Design Projects & ESQL Content Assist (`Ctrl+Space`)

A **Database Definition (`.dbm`)** is a **design-time** metadata model built via an ACE Toolkit JDBC connection so `dbmbuilder` indexes SQL Server schemas, tables, and columns for ESQL **`Ctrl+Space` Content Assist** and validation (eliminating `Unresolvable database table reference` warnings).

At **runtime**, your `Compute`, `Database`, or `Filter` nodes still execute SQL through an OS **ODBC DSN**, **`mqsisetdbparms`** credentials, and the node's **`Data source`** property (see [Windows 64-bit ODBC](#topic-216), [Linux `odbc.ini`](#topic-217), and [Credentials & `mqsicvp`](#topic-218)).

| Phase | Mechanism | What It Does |
| :--- | :--- | :--- |
| **Design Time (Toolkit)** | `.dbm` inside a **Data Design Project** + JDBC (`jre8`) | Indexes schemas, tables, and columns for ESQL **`Ctrl+Space`** autocomplete and editor validation |
| **Runtime (Integration Server / Node)** | **ODBC DSN** + **`mqsisetdbparms`** + node **`Data source`** | Executes live `SELECT`, `INSERT`, `UPDATE`, `DELETE`, and `PASSTHRU` SQL against SQL Server |

---

## Prerequisites (What You Need Beyond `#topic-215`)

1. **SQL Server Network & Auth Ready:** Follow **[SQL Server Network Prerequisites](#topic-215)** to ensure **TCP/IP** (default port `1433`) and **Mixed Mode** authentication are enabled, and that your SQL login (e.g., `ace_user`) has read/write permissions on the target database (e.g., `<DatabaseName>` or `ACE_db`).
2. **Java 8 Requirement (`JRE 1.8`):** **IBM ACE 12.0.x Toolkit** runs on **Java 8 (`JRE 1.8`)**. You **must** use the **`jre8`** build of the Microsoft SQL Server JDBC Driver (`mssql-jdbc-<version>.jre8.jar`) — picking `.jre11.jar` or newer causes `UnsupportedClassVersionError`.

---

## Step 1: Download & Extract the SQL Server JDBC Driver (`jre8`)

1. Open [Microsoft Learn — Download Microsoft JDBC Driver for SQL Server](https://learn.microsoft.com/en-us/sql/connect/jdbc/download-microsoft-jdbc-driver-for-sql-server).
2. Download the ZIP archive for the **Microsoft JDBC Driver for SQL Server** (e.g., `sqljdbc_13.6.0.0_enu.zip`).
3. Extract the archive to a permanent short path without spaces (e.g., `C:\sqljdbc_13.6\`).
4. Open the `enu\jars\` folder (e.g., `C:\sqljdbc_13.6\enu\jars\`) and locate **`mssql-jdbc-<version>.jre8.jar`** (for example, `mssql-jdbc-13.6.0.jre8.jar`).
   - Do **not** select `.jre11.jar`, `-javadoc.jar`, or `-sources.jar`.

---

## Step 2: Create & Test the JDBC Connection in ACE Toolkit (`Data Source Explorer`)

*(You can set up this connection upfront in **Data Source Explorer**, or inside the **Database Definition** wizard in Step 3.)*

1. Open **Data Source Explorer** in ACE Toolkit: **Window > Show View > Other... > Data Management > Data Source Explorer**.
2. Right-click **Database Connections > New...**.
3. Select database manager **`SQL Server`**, enter a clear **Connection Name** (e.g., `ACE_db`), and click **Next**.
4. Configure the **JDBC driver**:
   - In the **JDBC driver:** dropdown, choose a built-in SQL Server template (e.g., `SQL Server 2005` or `2014`).
   - Click the **Edit Driver Definition** / **Edit JAR List** icon next to the dropdown.
   - On the **JAR List** tab, remove any default missing JAR placeholder (such as `sqljdbc4.jar`), click **Add JAR/.zip...**, and select **`mssql-jdbc-<version>.jre8.jar`**.
   - *(Optional)* On the **Properties** tab, confirm **Driver Class** is `com.microsoft.sqlserver.jdbc.SQLServerDriver`, then click **OK**.
5. Enter the **Connection Parameters**:

| Parameter | Value / Example |
| :--- | :--- |
| **Database** | `<DatabaseName>` (e.g., `ACE_db`) |
| **Host** | `localhost` (or SQL Server hostname/IP) |
| **Port number** | `1433` |
| **User name** | `<UserName>` (e.g., `ace_user`) |
| **Password** | `<Password>` (check **Save password**) |

   And set the JDBC **Connection URL**:

```text
jdbc:sqlserver://localhost:1433;databaseName=<DatabaseName>
```

> [!TIP]
> **TLS/SSL on Microsoft JDBC 10.2+:** Newer drivers enable `encrypt=true` by default. If **Test Connection** fails with an SSL/certificate error on local development, append `;trustServerCertificate=true` or `;encrypt=false` to the **Connection URL**.

6. Click **Test Connection** -> confirm **`Connection succeeded.`** (or `Ping succeeded!`) -> click **Finish**.
7. Expand `<ConnectionName> > Schemas > dbo > Tables` in **Data Source Explorer** to verify your tables and columns appear.

---

## Step 3: Create a Data Design Project & Database Definition (`.dbm`)

> [!IMPORTANT]
> Database definitions (`.dbm`) **must** live inside a **Data Design Project** — **never** inside a Shared Library — so ACE Toolkit's `dbmbuilder` indexes schemas, tables, and columns for ESQL validation and `Ctrl+Space` Content Assist.

1. Confirm **Project > Build Automatically** is checked in the top menu.
2. Go to **File > New > Other... > Integration Development > Database Definition** > click **Next**.
3. Next to **Data design project:**, click **New...**, enter a project name (e.g., `ACE_db`), and click **Finish**.
   *(If prompted to switch to the **Data** perspective, click **No** to stay in **Integration Development**.)*
4. Select **Database type:** `SQL Server` and the matching **Version** (`2005` or `2014`) > click **Next**.
5. Select your tested JDBC connection (`ACE_db`) > click **Next**.
6. Select the target schema (`dbo`), check the tables you need (e.g., `CUSTOMERS`), and click **Finish**.
7. Verify in **Application Development > Independent Resources > `<DataDesignProject>`** that `<DataDesignProject>.dbm` appears and expands to `<DB> > dbo > <TABLE>` with its columns.

---

## Step 4: Link the Data Design Project to Your Application

1. In the **Application Development** view, right-click your Application.
2. Click **Manage included projects**.
3. Check your Data Design Project (`ACE_db`) and click **OK**.
   *(Alternative: right-click the Data Design Project under **Independent Resources** > **Add project to existing container** > select your Application.)*

> [!NOTE]
> A Data Design Project can only be included in **one** Application or Static Library at a time. Never place `.dbm` files inside a Shared Library.

---

## Step 5: Write ESQL Using Content Assist (`Ctrl+Space`)

1. Open your `.esql` file and verify there are no syntax errors above your cursor and no duplicate `CREATE COMPUTE MODULE` blocks.
2. **Case-Sensitivity Rule:** Always start database references with a capital **`D`**: **`Database.`** (`database.` and `DATABASE.` do **not** trigger Content Assist).
3. **Triggering Content Assist:**
   - **Schemas & Tables:** Type `FROM Database.` and press **`Ctrl+Space`**, or type `FROM Database.dbo.` and press **`Ctrl+Space`**.
   - **Columns:** After writing `FROM Database.dbo.CUSTOMERS AS c`, type `c.` inside `SELECT` or `WHERE` and press **`Ctrl+Space`**.

```esql
SET Environment.Variables.Customers[] =
    SELECT c.*
    FROM Database.dbo.CUSTOMERS AS c
    WHERE c.ID = id;
```

4. Save (`Ctrl+S`) and confirm the **Problems** view shows **no** `Unresolvable database table reference` warning.

> [!TIP]
> Ready to run your flow? Set up runtime connectivity using **[Windows 64-bit ODBC](#topic-216)** + **[Credentials & `mqsicvp`](#topic-218)**, and explore native ESQL writes in **[Database CRUD Statements (`Database.*`)](#topic-269)**.

---

## Common Pitfalls & Quick Fixes

| Symptom / Error | Exact Cause | Fix |
| :--- | :--- | :--- |
| `UnsupportedClassVersionError` in Driver | Loaded `.jre11.jar` or newer in ACE 12 Toolkit | Replace JAR in **Edit Driver Definition** with **`mssql-jdbc-*.jre8.jar`** |
| `Test Connection` SSL / cert failure | Microsoft JDBC 10.2+ defaults to `encrypt=true` | Append `;trustServerCertificate=true` or `;encrypt=false` to the JDBC URL |
| `Ctrl+Space` lists nothing / `Unresolvable` warning | `.dbm` inside a Shared Library or unlinked Data Design Project | Move `.dbm` to a **Data Design Project** and link via **Manage included projects** |
| `database.` triggers no suggestions | Case sensitivity (`database.` or `DATABASE.`) | Always type **`Database.`** with a capital **`D`** |
| Alias/column autocomplete stops working | Syntax error above cursor or duplicate `CREATE COMPUTE MODULE` | Fix earlier ESQL syntax errors and remove duplicate modules |
| New `.dbm` tables not recognized in ESQL | **Project > Build Automatically** is off or stale index | Enable **Project > Build Automatically** and run **Project > Clean...** |
| Error re-creating deleted Data Design Project | Leftover project folder remains on workspace disk | Delete the old directory from disk or choose a fresh Data Design Project name |

---

**Next Section — Monitoring, Tracing & Troubleshooting:** [Monitor and Administer Flows with ACE Web UI and REST Admin Port →](#topic-195)

---
id: topic-259
slug: mysql-cli-backup-and-restore-cheatsheet
topicNumber: 259
title: 'MySQL CLI Navigation, Backup & Restore (mysqldump) Cheat Sheet'
part: 'Part 4: Database Systems & Persistence'
sectionNumber: 35
sectionTitle: 'Relational Database Essentials & SQL'
versionBadge: 'MySQL 8.x / MariaDB'
difficulty: Beginner
readingTime: 6 min read
shortDescription: >-
  Essential MySQL CLI commands (SHOW DATABASES, DESCRIBE, SOURCE), exporting and
  restoring databases with mysqldump, and a quick-reference map of all SQL
  command families.
commandName: 'SHOW DATABASES SHOW TABLES DESCRIBE mysqldump SOURCE'
synonyms:
  - show databases
  - show tables
  - describe table
  - mysqldump
  - backup database
  - restore sql
  - import sql file
  - source sql
  - ddl dml dql dcl tcl
prerequisites:
  - 'Topic 120: MySQL Setup & Environments: Local XAMPP, phpMyAdmin & Docker'
---
## Overview
Once logged into a MySQL server, you only need a handful of CLI commands to inspect databases and tables, export backups with `mysqldump`, and restore `.sql` scripts.

---

## 1. Essential MySQL CLI Commands

| Command | Purpose |
| :--- | :--- |
| **`SHOW DATABASES;`** | Lists all databases on the server |
| **`USE enterprise_shop;`** | Switches active database |
| **`SHOW TABLES;`** | Lists all tables and views in the active database |
| **`DESCRIBE products;`** (or `DESC products;`) | Shows column names, types, `NULL`, keys, and defaults |
| **`SHOW CREATE TABLE orders;`** | Prints the exact `CREATE TABLE` DDL + foreign keys |
| **`SOURCE /path/to/schema.sql;`** | Executes an `.sql` file from inside an active `mysql>` session |
| **`STATUS;`** (or `\s`) | Displays server version, current user, charset, and connection info |
| **`EXIT;`** (or `QUIT;`) | Closes the MySQL CLI session |

### Example Session
```sql
SHOW DATABASES;
USE enterprise_shop;
SHOW TABLES;
DESCRIBE products;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+------------+---------------+------+-----+---------+----------------+
| Field      | Type          | Null | Key | Default | Extra          |
+------------+---------------+------+-----+---------+----------------+
| id         | bigint        | NO   | PRI | NULL    | auto_increment |
| sku        | varchar(64)   | NO   | UNI | NULL    |                |
| unit_price | decimal(10,2) | NO   |     | NULL    |                |
| stock      | int           | NO   |     | 0       |                |
+------------+---------------+------+-----+---------+----------------+
```

</details>

---

## 2. Backup / Export (`mysqldump`)

`mysqldump` runs from your **OS terminal** (not inside `mysql>`) and writes SQL statements into a `.sql` file:

```bash
# 1. Backup one full database (structure + data)
mysqldump -u app_user -p enterprise_shop > backup.sql

# 2. Backup only specific tables
mysqldump -u app_user -p enterprise_shop customers orders > tables_backup.sql

# 3. Backup structure only (no INSERT rows)
mysqldump -u app_user -p --no-data enterprise_shop > schema_only.sql

# 4. Backup data only (INSERT rows without CREATE TABLE)
mysqldump -u app_user -p --no-create-info enterprise_shop > data_only.sql

# 5. Backup from a running Docker container
docker exec mysql-dev mysqldump -u root -psecret enterprise_shop > backup.sql
```

*(In **phpMyAdmin**, select your database in the left sidebar and click the **Export** tab for the same SQL dump in the browser.)*

---

## 3. Restore / Import an `.sql` File

Make sure the target database exists (`CREATE DATABASE IF NOT EXISTS ...`), then import the dump file:

```bash
# 1. Bash / Linux / macOS / Windows CMD
mysql -u app_user -p enterprise_shop < backup.sql

# 2. Windows PowerShell ('<' redirection is reserved in PowerShell; pipe Get-Content)
Get-Content backup.sql -Raw | mysql -u app_user -p enterprise_shop

# 3. Inside an open mysql> prompt (works on any OS)
mysql> USE enterprise_shop;
mysql> SOURCE C:/backups/backup.sql;

# 4. Into a Docker container
Get-Content backup.sql -Raw | docker exec -i mysql-dev mysql -u root -psecret enterprise_shop
```

*(In **phpMyAdmin**, select the target database and click the **Import** tab to upload a `.sql` file.)*

---

## 4. SQL Command Families Master Cheat Sheet

| Family | Full Name | Core Commands | What It Does |
| :--- | :--- | :--- | :--- |
| **DDL** | Data Definition Language | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` | Defines and edits schemas, tables, and constraints |
| **DQL** | Data Query Language | `SELECT`, `FROM`, `WHERE`, `JOIN`, `GROUP BY` | Reads and aggregates data |
| **DML** | Data Manipulation Language | `INSERT`, `UPDATE`, `DELETE` | Adds, edits, and deletes rows |
| **DCL** | Data Control Language | `CREATE USER`, `GRANT`, `REVOKE`, `DROP USER` | Manages user accounts and access permissions |
| **TCL** | Transaction Control Language | `START TRANSACTION`, `COMMIT`, `ROLLBACK` | Groups changes into all-or-nothing atomic units |

---

## Pitfalls

- **Running `mysqldump` Inside `mysql>`:** `mysqldump` is a separate OS executable, not an SQL command. Run it directly from CMD, PowerShell, or Bash.
- **Using `<` in Windows PowerShell:** PowerShell rejects `<` file redirection (`The '<' operator is reserved for future use`). Use `Get-Content backup.sql -Raw | mysql -u ...` or run `SOURCE path/to/backup.sql;` inside `mysql>`.
- **Restoring Without Creating the Database First:** A single-database dump (`mysqldump db > backup.sql`) does not include `CREATE DATABASE`. Create the empty database first (`CREATE DATABASE IF NOT EXISTS enterprise_shop;`) before importing.

---

## Practice

### Q: You are on Windows PowerShell and want to restore `backup.sql` into an empty database named `shop_copy`. Which two commands accomplish this cleanly?
<details data-type="solution">
<summary>Reveal Answer</summary>

> **Answer:** Create the target database first, then pipe the file into `mysql` (since PowerShell does not support `<` input redirection):
> ```bash
> mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS shop_copy CHARACTER SET utf8mb4;"
> Get-Content backup.sql -Raw | mysql -u root -p shop_copy
> ```
</details>

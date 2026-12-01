---
id: topic-120
slug: mysql-setup-and-environments
topicNumber: 120
title: 'MySQL Setup & Environments: Local XAMPP, phpMyAdmin & Docker'
part: 'Part 4: Database Systems & Persistence'
sectionNumber: 35
sectionTitle: Relational Database Essentials & SQL
versionBadge: MySQL 8.x / MariaDB
difficulty: Beginner
readingTime: 8 min read
shortDescription: >-
  Quickly set up local MySQL environments using XAMPP and phpMyAdmin or Docker,
  configure default credentials, ports, and character encoding.
prerequisites:
  - 'Topic 120: Relational Database Fundamentals: Tables, Columns, Rows & Keys'
---
## Overview
Local MySQL development environments provide a relational database server and visual management tools, installed either via local bundles or isolated lightweight Docker containers.

---

## Option A: Setup via XAMPP & phpMyAdmin

### Step 1: Install & Launch
1. Download **XAMPP** for Windows or macOS from [apachefriends.org](https://www.apachefriends.org/).
2. Run the installer and ensure **MySQL** and **phpMyAdmin** components are checked.
3. Open the **XAMPP Control Panel**.
4. Click **Start** next to **Apache** (serves phpMyAdmin) and **MySQL** (database engine). Both turn green when active.

> [!NOTE] XAMPP & MariaDB Compatibility
> Standard modern XAMPP distributions bundle **MariaDB 10.4+** as their database engine. For all Java/JDBC syntax, DDL, DML, JOINs, and Spring Data JPA demonstrations in this handbook, MariaDB is 100% binary-compatible. If your production target strictly requires Oracle MySQL 8.4 LTS, use Option B (Docker) below.

```text
+-------------------------------------------------------------+
| XAMPP Control Panel                                         |
+-------------------------------------------------------------+
| Module    | PID(s) | Port(s)   | Actions                    |
| Apache    |  4280  | 80, 443   | [Stop] [Admin] [Config]    |
| MySQL     |  8192  | 3306      | [Stop] [Admin] [Config]    |
+-------------------------------------------------------------+
```

### Step 2: Access phpMyAdmin
1. Open your web browser and navigate to:
   ```text
   http://localhost/phpmyadmin
   ```
2. You will see the visual dashboard where you can create databases, view tables, and execute SQL statements in the **SQL** tab.

### Default Local XAMPP Credentials for Java Development
- **Host:** `localhost` (or `127.0.0.1`)
- **Port:** `3306`
- **Username:** `root`
- **Password:** `""` (Empty string by default)
- **JDBC URL Example:** `jdbc:mysql://localhost:3306/my_database?serverTimezone=UTC`

> [!TIP] Creating Your Own Dedicated User Account
> In real projects, avoid using `root`. See [MySQL Users, Server Login & Privileges (DCL)](#topic-256) to create a dedicated user account, grant permissions, and log in to the server.

---

## Option B: Setup via Docker Container

If you have Docker Desktop installed, running MySQL requires a single command:

```bash
docker run --name mysql-dev \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=app_db \
  -p 3306:3306 \
  -d mysql:8.4
```

### Explanation of Docker Flags:
- `--name mysql-dev`: Assigns an easy name to reference the container.
- `-e MYSQL_ROOT_PASSWORD=secret`: Sets the `root` administrative password.
- `-e MYSQL_DATABASE=app_db`: Automatically creates a starter database named `app_db`.
- `-p 3306:3306`: Forwards host port `3306` into container port `3306`.
- `-d mysql:8.4`: Runs the official MySQL 8.4 LTS image in the background (detached mode).

To verify the container is running:
```bash
docker ps
```

### MySQL Environment Deployment Comparison

| Setup Mode | Installation Effort | Host Impact | Version Flexibility | Recommended Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **XAMPP / MariaDB** | Minimal (GUI installer) | High (installs system services) | Bundled version only | Beginners wanting instant GUI via phpMyAdmin |
| **Native Installer** | Moderate (MSI / DMG) | High (runs background daemon) | Single installed version | Dedicated workstations without container runtimes |
| **Docker Container** | Low (single CLI command) | Zero (isolated filesystem) | Instant version switching | Modern development, multi-project workflows, CI/CD |
| **Testcontainers** | Zero (managed by Java tests) | Ephemeral (auto-terminated) | Any Docker image tag | Automated persistence unit & integration tests |

---

## Creating Your First Database

In phpMyAdmin or your SQL client (e.g., MySQL Workbench, DBeaver, IntelliJ Database Tool), execute:

```sql
CREATE DATABASE IF NOT EXISTS enterprise_shop
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE enterprise_shop;
```

> [!TIP] Always Use `utf8mb4` Encoding
> Standard `utf8` in MySQL only allocates up to 3 bytes per character, failing on emojis, rare Unicode glyphs, and supplementary characters. **Always use `utf8mb4`** for complete UTF-8 compliance.

---

## Pitfalls

- **Using Legacy `utf8` instead of `utf8mb4`:** MySQL's legacy `utf8` charset only supports 3 bytes, failing with errors when users submit 4-byte characters (emojis, complex scripts). Always specify `utf8mb4` and `utf8mb4_unicode_ci`.
- **Leaving Root Account Unprotected:** Local XAMPP and developmental Docker containers often default to an empty root password. Never reuse default development passwords in production environments.
- **Port 3306 Conflicts:** Running both local XAMPP and Docker MySQL instances simultaneously causes bind collisions on port 3306. Check active listening ports with `netstat` or PowerShell `Get-NetTCPConnection` before starting containers.

---

## Practice

### Q: Why is `utf8mb4` required in modern MySQL database configurations instead of MySQL's legacy `utf8` charset?
<details data-type="solution">
<summary>Reveal Answer</summary>

> **Answer:** MySQL's legacy `utf8` charset only supports up to 3 bytes per character. Real-world international text, including emojis, mathematical symbols, and historic glyphs, requires full 4-byte UTF-8 encoding. Attempting to insert a 4-byte character into a legacy `utf8` column triggers an `Incorrect string value` error. `utf8mb4` guarantees complete 4-byte Unicode support.
</details>

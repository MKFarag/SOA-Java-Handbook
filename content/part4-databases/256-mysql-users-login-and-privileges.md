---
id: topic-256
slug: mysql-users-login-and-privileges
topicNumber: 256
title: 'MySQL Users, Server Login & Privileges (DCL)'
part: 'Part 4: Database Systems & Persistence'
sectionNumber: 35
sectionTitle: 'Relational Database Essentials & SQL'
versionBadge: 'MySQL 8.x / MariaDB'
difficulty: Beginner
readingTime: 7 min read
shortDescription: >-
  Learn how to log in to a MySQL server as an admin, create dedicated user
  accounts, grant or revoke database privileges (DCL), and connect from CLI,
  GUIs, and Java apps.
commandName: 'CREATE USER GRANT REVOKE ALTER USER DROP USER mysql -u'
synonyms:
  - create user
  - mysql user account
  - login to mysql server
  - mysql -u
  - grant privileges
  - revoke
  - show grants
  - dcl
  - create role
  - identified by
prerequisites:
  - 'Topic 120: MySQL Setup & Environments: Local XAMPP, phpMyAdmin & Docker'
---
## Overview
Applications should never connect to a database using the `root` superuser. Instead, you create dedicated **user accounts** and control what they can access using **DCL (Data Control Language)** commands: `CREATE USER`, `GRANT`, and `REVOKE`.

---

## The `'username'@'host'` Format

MySQL identifies every account by **both** its username and the machine (`host`) it is allowed to log in from:

| Account Name | Where It Can Log In From | Common Use |
| :--- | :--- | :--- |
| **`'app_user'@'localhost'`** | Same machine only (Unix socket / local pipe) | Local XAMPP, local CLI login |
| **`'app_user'@'127.0.0.1'`** | Same machine only via TCP/IP | Local Java / JDBC apps connecting to `127.0.0.1` |
| **`'app_user'@'%'`** | Any remote IP or Docker network host | Remote clients, app servers, Docker containers |
| **`'app_user'@'192.168.1.%'`** | Any IP in the `192.168.1.x` subnet | Internal LAN / office servers |

> [!TIP] `'localhost'` vs `'%'`
> `'localhost'` does **not** match remote connections or TCP `127.0.0.1` on some clients. If your Java app or Docker container connects over TCP/IP, create `'app_user'@'%'` (or `'app_user'@'127.0.0.1'`).

---

## 1. Log In to the MySQL Server as Admin (`root`)

Before creating new accounts, log in as `root` (or another user with `CREATE USER` / `GRANT OPTION` rights):

```bash
# 1. Native MySQL (local machine - prompts for password)
mysql -u root -p

# 2. Remote MySQL server (specify host -h and port -P)
mysql -h 192.168.1.50 -P 3306 -u root -p

# 3. XAMPP on Windows (open Command Prompt or PowerShell)
C:\xampp\mysql\bin\mysql.exe -u root

# 4. Docker container named 'mysql-dev'
docker exec -it mysql-dev mysql -u root -p
```

Once connected, check which account you are logged in with:

```sql
SELECT USER(), CURRENT_USER();
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+----------------+----------------+
| USER()         | CURRENT_USER() |
+----------------+----------------+
| root@localhost | root@localhost |
+----------------+----------------+
```

</details>

---

## 2. Create a User Account (`CREATE USER`)

### Syntax
```sql
CREATE USER [IF NOT EXISTS] 'username'@'host'
IDENTIFIED BY 'strong_password';
```

### Example
```sql
-- Create a local-only account
CREATE USER IF NOT EXISTS 'app_user'@'localhost'
IDENTIFIED BY 'AppPass@2026';

-- Create a remote / Docker-accessible account
CREATE USER IF NOT EXISTS 'app_user'@'%'
IDENTIFIED BY 'AppPass@2026';

-- List existing accounts on the server
SELECT user, host FROM mysql.user ORDER BY user;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+------------------+-----------+
| user             | host      |
+------------------+-----------+
| app_user         | %         |
| app_user         | localhost |
| mysql.infoschema | localhost |
| mysql.sys        | localhost |
| root             | localhost |
+------------------+-----------+
```

</details>

---

## 3. Grant & Revoke Privileges (`GRANT`, `REVOKE`, `SHOW GRANTS`)

A brand-new user can connect to the server, **but has zero permissions on your databases** until you run `GRANT`.

### Common Privileges & Scope Levels

| Scope Syntax | Meaning | Example |
| :--- | :--- | :--- |
| **`*.*`** | All databases and all tables (global admin) | `GRANT ALL PRIVILEGES ON *.* TO ...` |
| **`db_name.*`** | All tables inside one database | `GRANT SELECT, INSERT ON enterprise_shop.* TO ...` |
| **`db_name.table_name`** | Only one specific table | `GRANT SELECT ON enterprise_shop.products TO ...` |

| Privilege | Allows |
| :--- | :--- |
| **`SELECT`** | Read rows (`SELECT`) |
| **`INSERT`**, **`UPDATE`**, **`DELETE`** | Modify rows (DML) |
| **`CREATE`**, **`ALTER`**, **`DROP`**, **`INDEX`** | Create or change tables and indexes (DDL) |
| **`ALL PRIVILEGES`** | Every permission inside the given scope |

### Syntax
```sql
GRANT privilege_list ON database.table TO 'username'@'host';
REVOKE privilege_list ON database.table FROM 'username'@'host';
```

### Example
```sql
-- 1. Least-privilege app user: read/write rows in 'enterprise_shop' only
GRANT SELECT, INSERT, UPDATE, DELETE
ON enterprise_shop.*
TO 'app_user'@'%';

-- 2. Database admin for one schema only (create/alter/drop tables too)
GRANT ALL PRIVILEGES
ON enterprise_shop.*
TO 'app_user'@'localhost';

-- 3. Remove DELETE permission from the remote app account
REVOKE DELETE
ON enterprise_shop.*
FROM 'app_user'@'%';

-- 4. Inspect active permissions for an account
SHOW GRANTS FOR 'app_user'@'%';
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+-------------------------------------------------------------------------------+
| Grants for app_user@%                                                         |
+-------------------------------------------------------------------------------+
| GRANT USAGE ON *.* TO `app_user`@`%`                                          |
| GRANT SELECT, INSERT, UPDATE ON `enterprise_shop`.* TO `app_user`@`%`         |
+-------------------------------------------------------------------------------+
```

</details>

> [!NOTE] Do You Need `FLUSH PRIVILEGES;`?
> No. In MySQL and MariaDB, `CREATE USER`, `GRANT`, and `REVOKE` reload the grant tables in memory automatically. You only need `FLUSH PRIVILEGES;` if you manually `INSERT`/`UPDATE` the `mysql.user` system table.

---

## 4. Log In With Your New Account

### Option A: Terminal / CLI Login
```bash
# Local login directly into the 'enterprise_shop' database
mysql -u app_user -p enterprise_shop

# Remote login to a MySQL server at 192.168.1.50
mysql -h 192.168.1.50 -P 3306 -u app_user -p enterprise_shop
```

<details data-type="output">
<summary>Expected Output</summary>

```text
Enter password: ************
Welcome to the MySQL monitor. Commands end with ; or \g.
Server version: 8.4.3 MySQL Community Server

mysql> SELECT CURRENT_USER(), DATABASE();
+----------------+-----------------+
| CURRENT_USER() | DATABASE()      |
+----------------+-----------------+
| app_user@%     | enterprise_shop |
+----------------+-----------------+
```

</details>

### Option B: Visual GUI Tools (phpMyAdmin, MySQL Workbench, DBeaver)

| Connection Field | Value to Enter |
| :--- | :--- |
| **Hostname** | `localhost` (same PC) or server IP (e.g. `192.168.1.50`) |
| **Port** | `3306` |
| **Username** | `app_user` |
| **Password** | `AppPass@2026` |
| **Default Schema** | `enterprise_shop` |

*(For phpMyAdmin on XAMPP: open `http://localhost/phpmyadmin`, log out if auto-logged in as `root`, or set `$cfg['Servers'][$i]['auth_type'] = 'cookie';` in `config.inc.php` so it asks for your username and password.)*

### Option C: Java / Spring Boot (`application.properties`)
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/enterprise_shop?serverTimezone=UTC
spring.datasource.username=app_user
spring.datasource.password=AppPass@2026
```

---

## 5. Change Password, Lock, Delete & Roles

### Update Password, Lock, or Drop a User
```sql
-- Change password
ALTER USER 'app_user'@'%' IDENTIFIED BY 'NewPass@2026';

-- Temporarily disable or re-enable login
ALTER USER 'app_user'@'%' ACCOUNT LOCK;
ALTER USER 'app_user'@'%' ACCOUNT UNLOCK;

-- Delete an account completely
DROP USER IF EXISTS 'old_intern'@'localhost';
```

### Group Permissions Using Roles (MySQL 8+)
Roles bundle common permissions once so you can assign them to multiple users cleanly:

```sql
-- 1. Create a read-only role and grant privileges to it
CREATE ROLE IF NOT EXISTS 'report_reader';
GRANT SELECT ON enterprise_shop.* TO 'report_reader';

-- 2. Assign the role to a user and activate it at login
CREATE USER IF NOT EXISTS 'analyst'@'%' IDENTIFIED BY 'ReadPass@2026';
GRANT 'report_reader' TO 'analyst'@'%';
SET DEFAULT ROLE ALL TO 'analyst'@'%';
```

---

## Quick Cheat Sheet

| Goal | Command |
| :--- | :--- |
| **Log in via CLI** | `mysql -u app_user -p enterprise_shop` |
| **Create user** | `CREATE USER 'u'@'host' IDENTIFIED BY 'pass';` |
| **Grant read/write on 1 DB** | `GRANT SELECT, INSERT, UPDATE, DELETE ON db.* TO 'u'@'host';` |
| **Check user privileges** | `SHOW GRANTS FOR 'u'@'host';` |
| **Revoke privilege** | `REVOKE DELETE ON db.* FROM 'u'@'host';` |
| **Change password** | `ALTER USER 'u'@'host' IDENTIFIED BY 'newpass';` |
| **Delete user** | `DROP USER IF EXISTS 'u'@'host';` |

---

## Pitfalls

- **Access Denied for `'app_user'@'localhost'` vs `'app_user'@'%'`:** MySQL prefers exact host matches over `'%'`. If `'app_user'@'localhost'` has a different password or fewer grants than `'app_user'@'%'`, local login checks the `'localhost'` entry first and rejects you.
- **No Space Between `-p` and Password (or Omit It):** Writing `mysql -u root -p secret` treats `secret` as the database name and prompts for a password. Always write `mysql -u root -p` (recommended) and enter the password at the prompt.
- **Forgetting `GRANT` on Remote Connections:** Creating a user alone only permits login. Attempting `SELECT` or opening tables fails with `SELECT command denied` until you run `GRANT ... ON db.* TO ...`.

---

## Practice

### Q: You created `'api_user'@'localhost'`, granted `SELECT` on `shop.*`, and can log in from the server terminal, but your Java backend running in Docker gets `Access denied for user 'api_user'@'172.18.0.5'`. Why, and how do you fix it?
<details data-type="solution">
<summary>Reveal Answer</summary>

> **Answer:** Because `'localhost'` only allows connections originating on the exact same machine socket, whereas Docker containers connect over the bridge network IP (`172.18.0.5`). Create and grant permissions for a matching remote host (or subnet), for example:
> ```sql
> CREATE USER 'api_user'@'%' IDENTIFIED BY 'StrongPass@2026';
> GRANT SELECT, INSERT, UPDATE ON shop.* TO 'api_user'@'%';
> ```
</details>

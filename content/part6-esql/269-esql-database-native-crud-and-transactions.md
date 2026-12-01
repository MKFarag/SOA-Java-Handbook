---
id: topic-269
slug: esql-database-native-crud-and-transactions
topicNumber: 269
title: "Database CRUD Statements (SELECT, INSERT, UPDATE, DELETE) & Transactions"
part: 'Part 6: ESQL'
sectionNumber: 7
sectionTitle: 'Database Operations in ESQL'
versionBadge: 'ESQL'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Perform native ESQL INSERT, UPDATE, DELETE, and SELECT against Database.* tables, inspect SQLCODE/SQLSTATE/SQLERRORTEXT, and control Automatic vs Commit transactions."
object: "Database CRUD & Transactions"
action: "Insert, Update, Delete & Check SQLCODE"
commandName: "Database.Schema.Table INSERT UPDATE DELETE SQLCODE SQLSTATE"
synonyms:
  - "esql insert into database"
  - "esql update database"
  - "esql delete from database"
  - "database schema table esql"
  - "passthru vs native esql"
  - "sqlcode sqlstate sqlerrortext esql"
  - "throw exception on database error"
  - "transaction automatic vs commit esql"
---

# Database CRUD Statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) & Transactions

Besides **`PASSTHRU`**, ESQL supports **native SQL statements** (`INSERT INTO Database...`, `UPDATE Database...`, `DELETE FROM Database...`, and `SELECT ... FROM Database...`) as first-class language statements that bind ESQL variables automatically without string SQL concatenation.

---

## 1. `PASSTHRU` vs. Native ESQL `Database.*` Statements

| Feature | **`PASSTHRU(...)`** | **Native ESQL (`Database.<Schema>.<Table>`)** |
| :--- | :--- | :--- |
| **SQL Style** | Raw vendor SQL string with `?` placeholders | Native ESQL syntax using `Database.<Schema>.<Table> AS alias` |
| **DB-Specific Features** | Supports vendor hints, `TOP`, `MERGE`, CTEs, sequences, DDL | Standard portable `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| **Variable Binding** | Positional args or `VALUES(...)` | Direct ESQL variable binding (`VALUES (custId, status)`) |
| **Best For** | Complex joins, vendor SQL, dynamic table names | Clean typed CRUD (`INSERT`/`UPDATE`/`DELETE`) with automatic parameter binding |

---

## 2. Native `INSERT`, `UPDATE`, `DELETE` & `SELECT` in ESQL

When writing native database statements, prefix the table with **`Database.`** (plus optional schema name, e.g., `Database.dbo.Orders`). Note that `Data source` on the Compute/Database node determines which ODBC DSN executes the query.

```esql
BROKER SCHEMA com.acme.db

CREATE COMPUTE MODULE OrderCrud_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();

        DECLARE orderId CHARACTER InputRoot.JSON.Data.orderId;
        DECLARE status  CHARACTER InputRoot.JSON.Data.status;
        DECLARE amount  DECIMAL   InputRoot.JSON.Data.amount;

        -- 1. Native SELECT into Environment list
        SET Environment.Variables.existing[] =
            SELECT O.ORDER_ID, O.STATUS
            FROM Database.dbo.ORDERS AS O
            WHERE O.ORDER_ID = orderId;

        IF EXISTS(Environment.Variables.existing[]) THEN
            -- 2. Native UPDATE
            UPDATE Database.dbo.ORDERS AS O
            SET STATUS = status,
                AMOUNT = amount
            WHERE O.ORDER_ID = orderId;
        ELSE
            -- 3. Native INSERT
            INSERT INTO Database.dbo.ORDERS (ORDER_ID, STATUS, AMOUNT)
            VALUES (orderId, status, amount);
        END IF;

        -- 4. Native DELETE (when cancelled)
        IF status = 'PURGE' THEN
            DELETE FROM Database.dbo.ORDERS AS O
            WHERE O.ORDER_ID = orderId;
        END IF;

        CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
        SET OutputRoot.JSON.Data.orderId = orderId;
        SET OutputRoot.JSON.Data.sqlCode = SQLCODE;
        RETURN TRUE;
    END;
END MODULE;
```

---

## 3. Handling Database Errors (`SQLCODE`, `SQLSTATE`, `SQLERRORTEXT`)

By default, a `Compute` or `Database` node has **`Throw exception on database error`** checked — if SQL fails, ACE immediately throws a `DatabaseException` to the **`Catch` / `Failure`** path.

If you **uncheck `Throw exception on database error`** (or want to log audit failures without rolling back), inspect ESQL's four built-in SQL diagnostic functions immediately after the statement:

| Built-In Function | Meaning | Typical Value |
| :--- | :--- | :--- |
| **`SQLCODE`** | Native numeric return code (`0` = success, `100` = no rows found in some drivers) | `0` |
| **`SQLSTATE`** | 5-character ANSI SQL state (`'00000'` = OK, `'23000'` = constraint violation) | `'23000'` |
| **`SQLNATIVEERROR`** | Database-vendor error number (e.g. SQL Server `2627`, Oracle `1`) | `2627` |
| **`SQLERRORTEXT`** | Full ODBC driver diagnostic text | `'Violation of PRIMARY KEY constraint...'` |

```esql
IF SQLCODE <> 0 THEN
    THROW USER EXCEPTION CATALOG 'BIPmsgs' MESSAGE 3001
        VALUES ('DB update failed', SQLSTATE, SQLNATIVEERROR, SQLERRORTEXT);
END IF;
```

---

## 4. `Transaction = Automatic` vs. `Transaction = Commit`

| Compute / Database Node Property | Behavior | Typical Use |
| :--- | :--- | :--- |
| **`Automatic`** *(Default)* | Joins the flow's transaction — if a downstream node throws an exception, **DB writes roll back** with MQ | Business updates that must stay consistent with message delivery |
| **`Commit`** | Commits the SQL statement **immediately inside that node**, even if the flow fails afterward | Writing an **audit log** or **error record** on a `Catch` branch that must persist even if the main transaction rolls back |

---

**Next:** [Calling Stored Procedures & Dynamic Result Sets in ESQL →](#topic-270)

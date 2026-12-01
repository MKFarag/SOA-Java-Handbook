---
id: topic-258
slug: sql-views-ctes-procedures-and-triggers
topicNumber: 258
title: 'SQL Views, CTEs (WITH), Stored Procedures & Triggers'
part: 'Part 4: Database Systems & Persistence'
sectionNumber: 35
sectionTitle: 'Relational Database Essentials & SQL'
versionBadge: 'MySQL 8+ / SQL Standard'
difficulty: Intermediate
readingTime: 8 min read
shortDescription: >-
  Reuse complex queries cleanly with Views and CTEs (WITH), encapsulate
  multi-step SQL in Stored Procedures, and automate row reactions with
  Triggers.
commandName: 'CREATE VIEW WITH CTE CREATE PROCEDURE CALL CREATE TRIGGER'
synonyms:
  - create view
  - cte
  - common table expression
  - with clause
  - stored procedure
  - call procedure
  - create trigger
  - delimiter
prerequisites:
  - 'Topic 124: SQL Aggregation & Grouping: COUNT, SUM, AVG, GROUP BY & HAVING'
---
## Overview
Instead of copying long SQL queries across reports and applications, databases let you package reusable logic inside **Views** (saved virtual tables), **CTEs** (temporary query names), **Stored Procedures** (callable routines), and **Triggers** (automatic row event hooks).

---

## 1. Views (`CREATE VIEW`)

A **View** is a saved `SELECT` query that you can query like a regular table without storing duplicate data.

### Syntax
```sql
CREATE OR REPLACE VIEW view_name AS
SELECT column1, column2 FROM table_name WHERE condition;
```

### Example
```sql
-- Save a reusable view of active VIP orders
CREATE OR REPLACE VIEW v_customer_orders AS
SELECT
    o.id AS order_id,
    o.order_number,
    c.email,
    o.total_amount
FROM orders o
JOIN customers c ON c.id = o.customer_id;

-- Query the view just like a normal table
SELECT * FROM v_customer_orders WHERE total_amount >= 200;

-- Remove a view
DROP VIEW IF EXISTS v_customer_orders;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+----------+--------------+-------------------+--------------+
| order_id | order_number | email             | total_amount |
+----------+--------------+-------------------+--------------+
|       12 | ORD-1012     | sarah@example.com |       349.00 |
+----------+--------------+-------------------+--------------+
```

</details>

---

## 2. Common Table Expressions — CTEs (`WITH ... AS`)

A **CTE** defines a temporary named result set using `WITH` that lives only for a single query—making complex queries much easier to read than nested subqueries.

### Syntax
```sql
WITH cte_name AS (
    SELECT ...
)
SELECT * FROM cte_name WHERE ...;
```

### Example
```sql
WITH customer_totals AS (
    SELECT
        c.id,
        c.first_name,
        COALESCE(SUM(o.total_amount), 0.00) AS total_spent
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id
    GROUP BY c.id, c.first_name
)
SELECT first_name, total_spent
FROM customer_totals
WHERE total_spent >= 300.00
ORDER BY total_spent DESC;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+------------+-------------+
| first_name | total_spent |
+------------+-------------+
| Sarah      |      549.00 |
| Omar       |      349.00 |
+------------+-------------+
```

</details>

---

## 3. Stored Procedures (`CREATE PROCEDURE` & `CALL`)

A **Stored Procedure** saves one or more SQL statements under a name in the database so you can run them on demand with parameters using `CALL`.

> [!NOTE] Why `DELIMITER //`?
> Inside `mysql` CLI and phpMyAdmin, semicolons (`;`) normally execute immediately. Temporarily changing the delimiter to `//` lets you write `;` inside `BEGIN ... END` without cutting the procedure in half.

### Syntax
```sql
DELIMITER //
CREATE PROCEDURE proc_name(IN param1 TYPE)
BEGIN
    -- SQL statements;
END //
DELIMITER ;
```

### Example
```sql
DELIMITER //
CREATE PROCEDURE GetOrdersByStatus(IN target_status VARCHAR(20))
BEGIN
    SELECT id, order_number, total_amount
    FROM orders
    WHERE status = target_status
    ORDER BY id DESC;
END //
DELIMITER ;

-- Run the stored procedure
CALL GetOrdersByStatus('PAID');

-- Remove it later if needed
DROP PROCEDURE IF EXISTS GetOrdersByStatus;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+----+--------------+--------------+
| id | order_number | total_amount |
+----+--------------+--------------+
| 14 | ORD-1014     |       189.50 |
| 12 | ORD-1012     |       349.00 |
+----+--------------+--------------+
```

</details>

---

## 4. Triggers (`CREATE TRIGGER`)

A **Trigger** is an SQL block that runs **automatically** `BEFORE` or `AFTER` an `INSERT`, `UPDATE`, or `DELETE` on a specific table.

### Accessing `OLD` and `NEW` Row Values

| Event | `OLD.column` Available? | `NEW.column` Available? |
| :--- | :--- | :--- |
| **`INSERT`** | No | **Yes** (row being inserted) |
| **`UPDATE`** | **Yes** (value before update) | **Yes** (value after update) |
| **`DELETE`** | **Yes** (row being deleted) | No |

### Syntax & Example
```sql
DELIMITER //
CREATE TRIGGER trg_customers_normalize_email
BEFORE INSERT ON customers
FOR EACH ROW
BEGIN
    SET NEW.email = LOWER(TRIM(NEW.email));
END //
DELIMITER ;

-- Example 2: Write an audit log row after a price update
DELIMITER //
CREATE TRIGGER trg_products_price_audit
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    IF OLD.unit_price <> NEW.unit_price THEN
        INSERT INTO price_audit (product_id, old_price, new_price)
        VALUES (NEW.id, OLD.unit_price, NEW.unit_price);
    END IF;
END //
DELIMITER ;

DROP TRIGGER IF EXISTS trg_customers_normalize_email;
```

---

## When to Use Which

| Feature | Saved in DB? | Accepts Parameters? | Best Used For |
| :--- | :--- | :--- | :--- |
| **View (`CREATE VIEW`)** | Yes | No | Hiding repetitive joins or sensitive columns behind a clean table name |
| **CTE (`WITH`)** | No (1 query) | N/A | Breaking a single multi-step query or aggregation into readable blocks |
| **Stored Procedure** | Yes | Yes (`IN`, `OUT`) | Multi-step batch SQL jobs invoked via `CALL` |
| **Trigger** | Yes | No | Automatic audit logs or normalizing `NEW` values on `INSERT`/`UPDATE` |

---

## Pitfalls

- **Forgetting to Reset `DELIMITER ;`:** After finishing a procedure or trigger with `END //`, reset `DELIMITER ;` immediately, or subsequent queries ending in `;` will appear incomplete to the CLI.
- **Updating the Same Table Inside Its Trigger:** A trigger on `products` cannot run `UPDATE products ...` on the same table (MySQL raises Error 1442). Modify columns using `SET NEW.col = ...` in a `BEFORE` trigger instead.
- **Overusing Views on Slow Queries:** A View is not pre-computed cache in MySQL—every `SELECT` against a View executes its underlying query and joins on the fly. Index the base table columns properly.

---

## Practice

### Q: When should you choose a CTE (`WITH ...`) over a `VIEW`?
<details data-type="solution">
<summary>Reveal Answer</summary>

> **Answer:** Use a **CTE (`WITH`)** when you only need a clean, readable intermediate table inside **one single query** without cluttering the database schema. Use a **View (`CREATE VIEW`)** when multiple queries, reports, or users need to query that same definition repeatedly.
</details>

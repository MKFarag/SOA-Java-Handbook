---
id: topic-257
slug: sql-functions-case-and-null-handling
topicNumber: 257
title: 'SQL DISTINCT, CASE, NULL Handling & Everyday Functions'
part: 'Part 4: Database Systems & Persistence'
sectionNumber: 35
sectionTitle: 'Relational Database Essentials & SQL'
versionBadge: 'SQL Standard / MySQL 8+'
difficulty: Beginner
readingTime: 7 min read
shortDescription: >-
  Remove duplicates with SELECT DISTINCT, write conditional logic with CASE
  WHEN, replace NULLs safely with COALESCE, and use everyday String, Date, and
  Numeric SQL functions.
commandName: 'DISTINCT CASE WHEN COALESCE IFNULL CONCAT DATE_FORMAT ROUND'
synonyms:
  - select distinct
  - case when
  - coalesce
  - ifnull
  - sql string functions
  - date_format
  - datediff
  - round
  - null handling
prerequisites:
  - 'Topic 122: SQL DML & Basic Querying: INSERT, UPDATE, DELETE & SELECT'
---
## Overview
Daily SQL queries constantly need deduplicated lists (`DISTINCT`), conditional labels (`CASE WHEN`), safe `NULL` defaults (`COALESCE`), and quick text, date, or math formatting right inside `SELECT`.

---

## 1. Remove Duplicates (`SELECT DISTINCT`)

`SELECT DISTINCT` returns only unique values (removing repeated rows from the result set).

### Syntax
```sql
SELECT DISTINCT column1, column2 FROM table_name;
```

### Example
```sql
-- Return each unique customer status once
SELECT DISTINCT status FROM customers ORDER BY status;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+-----------+
| status    |
+-----------+
| ACTIVE    |
| SUSPENDED |
+-----------+
```

</details>

---

## 2. `CASE` Statement (If / Else in SQL)

`CASE` evaluates conditions top-to-bottom and returns the first matching `THEN` value (or `ELSE` if none match).

### Syntax
```sql
CASE
    WHEN condition1 THEN result1
    WHEN condition2 THEN result2
    ELSE default_result
END
```

### Example
```sql
SELECT
    product_name,
    unit_price,
    CASE
        WHEN unit_price >= 200 THEN 'Premium'
        WHEN unit_price >= 50  THEN 'Standard'
        ELSE 'Budget'
    END AS price_tier
FROM products
ORDER BY unit_price DESC;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+---------------------+------------+------------+
| product_name        | unit_price | price_tier |
+---------------------+------------+------------+
| 4K Gaming Monitor   |     349.00 | Premium    |
| Mechanical Keyboard |      89.99 | Standard   |
| Wireless Mouse      |      29.50 | Budget     |
+---------------------+------------+------------+
```

</details>

---

## 3. Handling `NULL` Values (`COALESCE` vs `IFNULL`)

Any arithmetic with `NULL` (like `100 + NULL`) returns `NULL`. Replace missing values cleanly before displaying or calculating.

| Function | Arguments | Compatibility | Use When |
| :--- | :--- | :--- | :--- |
| **`COALESCE(a, b, ...)`** | 2 or more (returns first non-`NULL`) | **ANSI SQL Standard** (MySQL, PostgreSQL, Oracle, SQL Server) | Default choice for portable SQL |
| **`IFNULL(a, fallback)`** | Exactly 2 arguments | MySQL / MariaDB only | Quick MySQL-only fallback |

### Example
```sql
SELECT
    first_name,
    COALESCE(phone, 'N/A') AS contact_phone,
    unit_price - COALESCE(discount, 0.00) AS final_price
FROM customers;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+------------+---------------+-------------+
| first_name | contact_phone | final_price |
+------------+---------------+-------------+
| Mona       | 01012345678   |       90.00 |
| Omar       | N/A           |      100.00 |
+------------+---------------+-------------+
```

</details>

---

## 4. Everyday String Functions

| Function | Purpose | Example | Result |
| :--- | :--- | :--- | :--- |
| **`CONCAT(a, b, ...)`** | Joins strings (`NULL` if any arg is `NULL`) | `CONCAT('Mona', ' ', 'Ali')` | `'Mona Ali'` |
| **`UPPER(s)` / `LOWER(s)`** | Converts case | `UPPER('egp')` | `'EGP'` |
| **`TRIM(s)`** | Removes leading & trailing spaces | `TRIM('  hi  ')` | `'hi'` |
| **`CHAR_LENGTH(s)`** | Counts characters (use `LENGTH` for bytes) | `CHAR_LENGTH('Hello')` | `5` |
| **`SUBSTRING(s, start, len)`** | Extracts part of string (`1`-based) | `SUBSTRING('ORD-2026', 5, 4)` | `'2026'` |
| **`REPLACE(s, old, new)`** | Replaces substring occurrences | `REPLACE('A-B', '-', '_')` | `'A_B'` |

### Example
```sql
SELECT
    id,
    CONCAT(UPPER(TRIM(last_name)), ', ', first_name) AS display_name,
    LOWER(email) AS normalized_email
FROM customers;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+----+---------------+--------------------+
| id | display_name  | normalized_email   |
+----+---------------+--------------------+
|  1 | CONNOR, Sarah | sarah@example.com  |
+----+---------------+--------------------+
```

</details>

---

## 5. Date & Time Functions

| Function | Purpose | Example | Result |
| :--- | :--- | :--- | :--- |
| **`NOW()`** | Current date and time | `NOW()` | `2026-12-01 11:30:00` |
| **`CURDATE()`** | Current date only | `CURDATE()` | `2026-12-01` |
| **`DATEDIFF(d1, d2)`** | Days between `d1 - d2` | `DATEDIFF('2026-12-10', '2026-12-01')` | `9` |
| **`DATE_ADD(d, INTERVAL n UNIT)`** | Adds days, months, or years | `DATE_ADD('2026-12-01', INTERVAL 7 DAY)` | `2026-12-08` |
| **`DATE_FORMAT(d, fmt)`** | Formats date as string | `DATE_FORMAT(NOW(), '%d/%m/%Y')` | `'01/12/2026'` |
| **`YEAR(d)` / `MONTH(d)` / `DAY(d)`** | Extracts calendar parts | `YEAR('2026-12-01')` | `2026` |

### Example
```sql
SELECT
    order_number,
    DATE_FORMAT(order_date, '%Y-%m-%d') AS formatted_date,
    DATEDIFF(CURDATE(), order_date) AS days_since_order
FROM orders
WHERE order_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY);
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+--------------+----------------+------------------+
| order_number | formatted_date | days_since_order |
+--------------+----------------+------------------+
| ORD-1042     | 2026-11-28     |                3 |
+--------------+----------------+------------------+
```

</details>

---

## 6. Numeric Functions

| Function | Purpose | Example | Result |
| :--- | :--- | :--- | :--- |
| **`ROUND(x, decimals)`** | Rounds to `decimals` places | `ROUND(19.996, 2)` | `20.00` |
| **`CEIL(x)`** | Always rounds up | `CEIL(4.1)` | `5` |
| **`FLOOR(x)`** | Always rounds down | `FLOOR(4.9)` | `4` |
| **`ABS(x)`** | Absolute positive value | `ABS(-25)` | `25` |
| **`MOD(a, b)`** | Remainder of `a / b` | `MOD(10, 3)` | `1` |

### Example
```sql
SELECT
    sku,
    unit_price,
    ROUND(unit_price * 1.14, 2) AS price_with_vat
FROM products;
```

<details data-type="output">
<summary>Expected Output</summary>

```text
+--------+------------+----------------+
| sku    | unit_price | price_with_vat |
+--------+------------+----------------+
| KEY-01 |      89.99 |         102.59 |
| MOU-02 |      29.50 |          33.63 |
+--------+------------+----------------+
```

</details>

---

## Pitfalls

- **`CONCAT()` With `NULL` Returns `NULL`:** If `middle_name` is `NULL`, `CONCAT(first_name, ' ', middle_name)` returns `NULL` for the entire string. Wrap nullable columns with `COALESCE(middle_name, '')` or use `CONCAT_WS(' ', first_name, middle_name, last_name)` (which skips `NULL` values).
- **Applying Functions to Indexed Columns in `WHERE`:** Writing `WHERE YEAR(order_date) = 2026` disables B-Tree index lookups. Use a date range instead: `WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'`.
- **Omitting `ELSE` in `CASE`:** If no `WHEN` branch matches and there is no `ELSE`, SQL returns `NULL` silently. Always include an explicit `ELSE` branch unless `NULL` is intentional.

---

## Practice

### Q: Why does `SELECT order_id, price - discount AS net FROM orders;` output `NULL` when `discount` is not set (`NULL`), and how do you fix it?
<details data-type="solution">
<summary>Reveal Answer</summary>

> **Answer:** In SQL, arithmetic with an unknown (`NULL`) value always produces `NULL`. Wrap the nullable column with `COALESCE`:
> ```sql
> SELECT order_id, price - COALESCE(discount, 0.00) AS net FROM orders;
> ```
</details>

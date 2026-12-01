---
id: topic-270
slug: esql-stored-procedures-and-resultsets
topicNumber: 270
title: "Calling Stored Procedures & Dynamic Result Sets in ESQL"
part: 'Part 6: ESQL'
sectionNumber: 7
sectionTitle: 'Database Operations in ESQL'
versionBadge: 'ESQL'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Declare and call SQL Server, Oracle, and DB2 stored procedures in ESQL using LANGUAGE DATABASE EXTERNAL NAME, IN/OUT/INOUT parameters, and DYNAMIC RESULT SETS."
object: "Stored Procedures"
action: "Invoke Procedures & Read Result Sets"
commandName: "LANGUAGE DATABASE EXTERNAL NAME DYNAMIC RESULT SETS"
synonyms:
  - "stored procedure esql"
  - "language database external name"
  - "dynamic result sets esql"
  - "call stored procedure sql server ace"
  - "oracle package procedure esql"
  - "in out inout database procedure"
---

# Calling Stored Procedures & Dynamic Result Sets in ESQL

ESQL lets you call **SQL Server, Oracle, DB2, or PostgreSQL stored procedures** cleanly using a **`CREATE PROCEDURE ... LANGUAGE DATABASE`** wrapper — supporting **`IN`**, **`OUT`**, and **`INOUT`** parameters plus **`DYNAMIC RESULT SETS`** returned directly into `Environment.Variables`.

---

## 1. Basic Stored Procedure (`IN` and `OUT` Parameters)

Suppose SQL Server has a stored procedure `dbo.sp_GetCustomerTier`:

```esql
BROKER SCHEMA com.acme.db

CREATE COMPUTE MODULE CallCustomerProc_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();

        DECLARE custId   CHARACTER InputRoot.JSON.Data.customerId;
        DECLARE tierOut  CHARACTER '';
        DECLARE limitOut DECIMAL   0.0;

        -- Invoke the external database stored procedure
        CALL GetCustomerTierProc(custId, tierOut, limitOut);

        CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
        SET OutputRoot.JSON.Data.customerId  = custId;
        SET OutputRoot.JSON.Data.tier        = COALESCE(tierOut, 'STANDARD');
        SET OutputRoot.JSON.Data.creditLimit = COALESCE(limitOut, 0.0);
        RETURN TRUE;
    END;
END MODULE;

-- Procedure signature declared inside the module (or schema level)
CREATE PROCEDURE GetCustomerTierProc (
    IN  p_cust_id CHARACTER,
    OUT p_tier    CHARACTER,
    OUT p_limit   DECIMAL
)
LANGUAGE DATABASE
EXTERNAL NAME "dbo.sp_GetCustomerTier";
```

> [!NOTE]
> **Double Quotes Around `EXTERNAL NAME`:** Always wrap schema-qualified names like `"dbo.sp_GetCustomerTier"` (SQL Server) or `"MYSCHEMA.PKG_ORDERS.GET_ORDER"` (Oracle package procedure) in **double quotes `"..."`**, because SQL identifiers containing dots are treated as a single external procedure name.

---

## 2. Returning Result Sets (`DYNAMIC RESULT SETS`)

When a stored procedure executes a `SELECT` query and returns one or more **result sets** (cursor/table rows), add **`DYNAMIC RESULT SETS 1`** (or `2`, etc.) to the declaration and pass an `Environment` / `OutputRoot` **array reference `[]`** when calling it!

```esql
BROKER SCHEMA com.acme.db

CREATE COMPUTE MODULE FetchOrdersProc_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();

        DECLARE custId CHARACTER InputRoot.JSON.Data.customerId;

        -- Result set 1 populates Environment.Variables.OrderRows[] automatically
        CALL GetOrdersByCustomerProc(custId, Environment.Variables.OrderRows[]);

        CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
        CREATE FIELD OutputRoot.JSON.Data.orders IDENTITY (JSON.Array)orders;

        DECLARE rowRef REFERENCE TO Environment.Variables.OrderRows[1];
        DECLARE i INTEGER 1;

        WHILE LASTMOVE(rowRef) DO
            SET OutputRoot.JSON.Data.orders.Item[i].orderId = rowRef.ORDER_ID;
            SET OutputRoot.JSON.Data.orders.Item[i].total   = rowRef.TOTAL_AMOUNT;
            SET i = i + 1;
            MOVE rowRef NEXTSIBLING REPEAT TYPE NAME;
        END WHILE;

        RETURN TRUE;
    END;
END MODULE;

CREATE PROCEDURE GetOrdersByCustomerProc (
    IN p_cust_id CHARACTER
)
LANGUAGE DATABASE
DYNAMIC RESULT SETS 1
EXTERNAL NAME "dbo.sp_GetOrdersByCustomer";
```

<details data-type="output">
<summary>Expected JSON Output from Stored Procedure Result Set</summary>

```json
{
  "orders": [
    { "orderId": "ORD-901", "total": 450.00 },
    { "orderId": "ORD-902", "total": 120.50 }
  ]
}
```

</details>

---

## 3. Stored Procedure Tips & Common Pitfalls

| Issue | Fix |
| :--- | :--- |
| **`ResultSet count mismatch` error** | The number in `DYNAMIC RESULT SETS N` must match the exact number of `[]` result-set arguments passed in `CALL` |
| **Targeting a specific schema / DSN** | Specify the ODBC DSN on the Compute node's **Data source** property (or route via `PASSTHRU('EXEC ...' TO Database.<DSN>)` when querying a secondary DSN) |
| **Oracle `REF CURSOR` output** | Oracle stored procedures returning `SYS_REFCURSOR` work with `DYNAMIC RESULT SETS 1` automatically via ACE's DataDirect ODBC Oracle driver |
| **NULL parameters in `OUT` args** | Initialize `OUT` ESQL variables with default values (`''`, `0`) and wrap results in `COALESCE(...)` |

---

**See also:** [Database Queries with `PASSTHRU`](#topic-239) · [Database CRUD & Transactions](#topic-269) · [ODBC Credentials & `mqsicvp`](#topic-218)

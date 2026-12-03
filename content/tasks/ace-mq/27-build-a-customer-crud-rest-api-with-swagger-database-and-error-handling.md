---
topic: ACE & MQ
title: Build a Customer CRUD REST API with Swagger, Database, and Error Handling
badge: High Priority
---

1. Create the `dbo.CUSTOMERS` table (`ID`, `NAME`, `AGE`) with sample seed rows in SQL Server, and confirm your 64-bit ODBC System DSN (`<DSN_Name>`) and ACE credentials (`mqsisetdbparms`) are configured.
   ```sql filename="customer-db.sql"
   CREATE TABLE dbo.CUSTOMERS (
       ID   INT           NOT NULL PRIMARY KEY,
       NAME NVARCHAR(100) NOT NULL,
       AGE  INT           NOT NULL CHECK (AGE > 0 AND AGE <= 150)
   );
   GO

   INSERT INTO dbo.CUSTOMERS (ID, NAME, AGE) VALUES (1, 'Mona Ali', 26);
   INSERT INTO dbo.CUSTOMERS (ID, NAME, AGE) VALUES (2, 'Omar Hassan', 31);
   INSERT INTO dbo.CUSTOMERS (ID, NAME, AGE) VALUES (3, 'Sara Mahmoud', 24);
   GO

   SELECT ID, NAME, AGE FROM dbo.CUSTOMERS ORDER BY ID;
   ```
   ```explain
   1-5: Creates the `dbo.CUSTOMERS` table with primary key `ID`, required `NAME`, and `AGE` constrained between `1` and `150`.
   6: SQL Server batch separator (`GO`) committing the `CREATE TABLE` DDL before inserting sample data.
   8-10: Inserts three seed customer records (`ID` `1`, `2`, `3`) for immediate REST API testing.
   11: Commits the seed `INSERT` batch.
   13: Verifies that `dbo.CUSTOMERS` exists and returns the initial rows ordered by `ID`.
   ```
   > Note: See [Connect ACE to SQL Server on Windows (64-bit ODBC)](#topic-216) and [Configure Database Credentials, Verify with mqsicvp, and Query SQL Server](#topic-218) to register and bind `<DSN_Name>`. If using MySQL or PostgreSQL instead of SQL Server, omit `dbo.` / `GO` and use `VARCHAR(100)`.

2. Download `customer-api-swagger.json` (or copy it directly) to define the Swagger 2.0 specification for all five Customer CRUD endpoints (`GET /customers`, `POST /customers`, `GET /customers/{id}`, `PUT /customers/{id}`, `DELETE /customers/{id}`) and their request/error models.
   ```json filename="customer-api-swagger.json"
   {
     "swagger": "2.0",
     "info": {
       "title": "Customer CRUD API",
       "version": "1.0.0",
       "description": "Sample Customer CRUD REST API for IBM ACE with native ESQL Database CRUD and Error Handling."
     },
     "basePath": "/customerapi/v1",
     "schemes": [
       "http"
     ],
     "consumes": [
       "application/json"
     ],
     "produces": [
       "application/json"
     ],
     "paths": {
       "/customers": {
         "get": {
           "operationId": "getAllCustomers",
           "summary": "Get all customers",
           "responses": {
             "200": {
               "description": "List of all customers",
               "schema": {
                 "type": "array",
                 "items": {
                   "$ref": "#/definitions/Customer"
                 }
               }
             },
             "500": {
               "description": "Internal server error",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             }
           }
         },
         "post": {
           "operationId": "createCustomer",
           "summary": "Create a new customer",
           "parameters": [
             {
               "name": "body",
               "in": "body",
               "required": true,
               "schema": {
                 "$ref": "#/definitions/Customer"
               }
             }
           ],
           "responses": {
             "201": {
               "description": "Customer created",
               "schema": {
                 "$ref": "#/definitions/Customer"
               }
             },
             "400": {
               "description": "Validation error or duplicate customer ID",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             },
             "500": {
               "description": "Internal server error",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             }
           }
         }
       },
       "/customers/{id}": {
         "parameters": [
           {
             "name": "id",
             "in": "path",
             "required": true,
             "type": "integer",
             "format": "int32"
           }
         ],
         "get": {
           "operationId": "getCustomerById",
           "summary": "Get one customer by ID",
           "responses": {
             "200": {
               "description": "Customer found",
               "schema": {
                 "$ref": "#/definitions/Customer"
               }
             },
             "400": {
               "description": "Invalid customer ID",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             },
             "404": {
               "description": "Customer not found",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             },
             "500": {
               "description": "Internal server error",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             }
           }
         },
         "put": {
           "operationId": "updateCustomer",
           "summary": "Update an existing customer by ID",
           "parameters": [
             {
               "name": "body",
               "in": "body",
               "required": true,
               "schema": {
                 "$ref": "#/definitions/CustomerUpdate"
               }
             }
           ],
           "responses": {
             "200": {
               "description": "Customer updated",
               "schema": {
                 "$ref": "#/definitions/Customer"
               }
             },
             "400": {
               "description": "Invalid customer ID or payload",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             },
             "404": {
               "description": "Customer not found",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             },
             "500": {
               "description": "Internal server error",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             }
           }
         },
         "delete": {
           "operationId": "deleteCustomer",
           "summary": "Delete a customer by ID",
           "responses": {
             "200": {
               "description": "Customer deleted",
               "schema": {
                 "$ref": "#/definitions/DeleteResponse"
               }
             },
             "400": {
               "description": "Invalid customer ID",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             },
             "404": {
               "description": "Customer not found",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             },
             "500": {
               "description": "Internal server error",
               "schema": {
                 "$ref": "#/definitions/ErrorResponse"
               }
             }
           }
         }
       }
     },
     "definitions": {
       "Customer": {
         "type": "object",
         "required": [
           "id",
           "name",
           "age"
         ],
         "properties": {
           "id": {
             "type": "integer",
             "format": "int32",
             "example": 101
           },
           "name": {
             "type": "string",
             "example": "Mona Ali"
           },
           "age": {
             "type": "integer",
             "format": "int32",
             "example": 26
           }
         }
       },
       "CustomerUpdate": {
         "type": "object",
         "required": [
           "name",
           "age"
         ],
         "properties": {
           "name": {
             "type": "string",
             "example": "Mona Ali Updated"
           },
           "age": {
             "type": "integer",
             "format": "int32",
             "example": 27
           }
         }
       },
       "DeleteResponse": {
         "type": "object",
         "properties": {
           "message": {
             "type": "string",
             "example": "Customer deleted"
           },
           "id": {
             "type": "integer",
             "format": "int32",
             "example": 101
           }
         }
       },
       "ErrorResponse": {
         "type": "object",
         "properties": {
           "error": {
             "type": "string",
             "example": "Customer not found"
           }
         }
       }
     }
   }
   ```
   ```explain
   2-7: Declares Swagger 2.0 metadata (`title`, `version`, `description`) required by ACE Toolkit's REST API wizard.
   8-17: Sets the API root path `/customerapi/v1`, HTTP transport, and default JSON request/response media types.
   20-40: Defines `GET /customers` (`operationId`: `getAllCustomers`) returning an array of `Customer` objects (`200`) or `ErrorResponse` (`500`).
   41-74: Defines `POST /customers` (`operationId`: `createCustomer`) accepting a `Customer` JSON body and returning `201`, `400`, or `500`.
   77-85: Declares the shared `{id}` integer path parameter inherited by `GET`, `PUT`, and `DELETE` on `/customers/{id}`.
   86-115: Defines `GET /customers/{id}` (`operationId`: `getCustomerById`) with `200`, `400`, `404`, and `500` responses.
   116-155: Defines `PUT /customers/{id}` (`operationId`: `updateCustomer`) accepting `CustomerUpdate` (`name`, `age`) in the body and returning the updated `Customer` or `400`/`404`/`500`.
   156-185: Defines `DELETE /customers/{id}` (`operationId`: `deleteCustomer`) returning `DeleteResponse` (`200`) or `400`/`404`/`500`.
   189-212: Defines the `Customer` schema requiring `id`, `name`, and `age`.
   213-230: Defines `CustomerUpdate` requiring `name` and `age` for `PUT` updates without duplicating `id` in the body.
   231-244: Defines `DeleteResponse` (`message` and deleted `id`).
   245-254: Defines the clean `ErrorResponse` JSON model (`{ "error": "..." }`) returned for `400`, `404`, and `500` responses.
   ```
   > Note: Swagger 2.0 JSON imports directly into ACE 11, 12, and 13 Toolkit, Swagger UI (`http://localhost:7800/customerapi/v1/api-docs`), and Postman. Use **Download** to save `customer-api-swagger.json` or **Copy** to paste it into your project.

3. In ACE Toolkit, click `File > New > REST API`, enter `CustomerAPI`, select `Import resources and operations defined in a Swagger document`, browse to `customer-api-swagger.json`, and click `Create Subflow` next to all five operations (`getAllCustomers`, `createCustomer`, `getCustomerById`, `updateCustomer`, `deleteCustomer`) in the `REST API Description` editor.
   > Note: See [ACE REST API Projects (OpenAPI/Swagger), Subflows, and RESTRequest Nodes](#topic-254). Never place `HTTPInput` or `HTTPReply` inside an operation `.subflow` because ACE's generated REST router flow handles receiving HTTP requests and sending replies automatically.

4. Open each generated operation `.subflow`, place a `Compute` node between the `Input` and `Output` terminals (`Input -> Compute -> Output`), set `Basic > Data source` to `<DSN_Name>`, and set `Basic > Compute mode` to `LocalEnvironment And Message`.
   > Note: Leaving `Compute mode` at its default `Message` causes ACE to discard `OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode` and return `200 OK` even when setting `201`, `400`, `404`, or `500`.

5. Implement `POST /customers` inside `createCustomer.subflow` (`CreateCustomer_Compute`) to validate `id`, `name`, and `age`, check for duplicate `ID` with a native `SELECT`, insert the row with `INSERT INTO Database.dbo.CUSTOMERS`, and return HTTP `201 Created`.
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE CreateCustomer_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE custId   INTEGER   InputRoot.JSON.Data.id;
           DECLARE custName CHARACTER InputRoot.JSON.Data.name;
           DECLARE custAge  INTEGER   InputRoot.JSON.Data.age;

           IF custId IS NULL OR custId <= 0 OR COALESCE(custName, '') = '' OR custAge IS NULL OR custAge <= 0 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.error = 'Valid id, name, and age are required';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.existing[] =
               SELECT C.ID
               FROM Database.dbo.CUSTOMERS AS C
               WHERE C.ID = custId;

           IF EXISTS(Environment.Variables.existing[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.error = 'Customer ID already exists';
               RETURN TRUE;
           END IF;

           INSERT INTO Database.dbo.CUSTOMERS (ID, NAME, AGE)
           VALUES (custId, custName, custAge);

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 201;
           SET OutputRoot.JSON.Data.id   = custId;
           SET OutputRoot.JSON.Data.name = custName;
           SET OutputRoot.JSON.Data.age  = custAge;
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema grouping the Customer REST API ESQL modules.
   3-4: Defines `CreateCustomer_Compute` and its `Main()` entry point.
   6-7: Copies incoming transport headers with `CopyMessageHeaders()` (auto-generated by ACE Toolkit) and creates the `JSON` output domain.
   9-11: Reads `id`, `name`, and `age` directly from the incoming JSON body.
   13-17: Rejects missing or invalid values with HTTP `400` and a clean `error` message.
   19-22: Checks whether a customer with `custId` already exists using a native ESQL `SELECT` against `Database.dbo.CUSTOMERS`.
   24-28: Returns HTTP `400` when a duplicate `ID` is found.
   30-31: Inserts the new customer row using native ESQL `INSERT INTO Database.dbo.CUSTOMERS`.
   33-37: Sets HTTP `201 Created` and returns the created customer JSON.
   ```
   > Note: See [Database CRUD Statements (SELECT, INSERT, UPDATE, DELETE) & Transactions](#topic-269) for native `Database.<Schema>.<Table>` queries and automatic variable binding directly in ESQL.

6. Implement `GET /customers` inside `getAllCustomers.subflow` (`GetAllCustomers_Compute`) using a native `SELECT ... FROM Database.dbo.CUSTOMERS`, wrap the rows in `IDENTITY (JSON.Array)Data`, and return HTTP `200 OK` (or `[]` when empty).
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE GetAllCustomers_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           SET Environment.Variables.customers[] =
               SELECT C.ID, C.NAME, C.AGE
               FROM Database.dbo.CUSTOMERS AS C;

           CREATE FIELD OutputRoot.JSON.Data IDENTITY (JSON.Array)Data;

           DECLARE i INTEGER 1;
           FOR cust AS Environment.Variables.customers[] DO
               SET OutputRoot.JSON.Data.Item[i].id   = cust.ID;
               SET OutputRoot.JSON.Data.Item[i].name = cust.NAME;
               SET OutputRoot.JSON.Data.Item[i].age  = cust.AGE;
               SET i = i + 1;
           END FOR;

           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace.
   3-4: Defines `GetAllCustomers_Compute` and its `Main()` entry point.
   6-7: Copies headers and initializes the `JSON` output domain.
   9-11: Fetches all customer rows from `Database.dbo.CUSTOMERS` into `Environment.Variables.customers[]`.
   13: Creates `OutputRoot.JSON.Data` as `JSON.Array` so ACE emits `[...]` (returns `[]` cleanly if the table is empty).
   15-21: Loops over each row (`1`-based `Item[i]`) and maps `id`, `name`, and `age`.
   23: Propagates the JSON array response (HTTP `200` by default).
   ```
   > Note: See [Arrays, CARDINALITY & JSON.Array](#topic-228) — `CREATE FIELD OutputRoot.JSON.Data IDENTITY (JSON.Array)Data;` is required so ACE outputs `[...]` instead of `{"Item": ...}`. Note also that native ESQL `SELECT` on `Database.*` does not use `ORDER BY`.

7. Implement `GET /customers/{id}` inside `getCustomerById.subflow` (`GetCustomerById_Compute`) to read `InputLocalEnvironment.REST.Input.Parameters.id`, validate the `ID` (`400`), query `Database.dbo.CUSTOMERS`, return `404` when missing, or return the customer JSON (`200`).
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE GetCustomerById_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE custId INTEGER CAST(InputLocalEnvironment.REST.Input.Parameters.id AS INTEGER DEFAULT -1);

           IF custId IS NULL OR custId <= 0 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.error = 'Invalid customer id';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.cust[] =
               SELECT C.ID, C.NAME, C.AGE
               FROM Database.dbo.CUSTOMERS AS C
               WHERE C.ID = custId;

           IF NOT EXISTS(Environment.Variables.cust[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404;
               SET OutputRoot.JSON.Data.error = 'Customer not found';
               RETURN TRUE;
           END IF;

           SET OutputRoot.JSON.Data.id   = Environment.Variables.cust.ID;
           SET OutputRoot.JSON.Data.name = Environment.Variables.cust.NAME;
           SET OutputRoot.JSON.Data.age  = Environment.Variables.cust.AGE;
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace.
   3-4: Defines `GetCustomerById_Compute` and its `Main()` entry point.
   6-7: Copies headers and attaches the `JSON` domain.
   9: Reads path parameter `{id}` and casts it to `INTEGER` (`-1` if non-numeric).
   11-15: Returns HTTP `400` if `{id}` is missing, non-numeric, or `<= 0`.
   17-20: Queries `Database.dbo.CUSTOMERS` for the matching `ID`.
   22-26: Returns HTTP `404` when no row matches `custId`.
   28-31: Writes `id`, `name`, and `age` to `OutputRoot.JSON.Data` and returns HTTP `200`.
   ```

8. Implement `PUT /customers/{id}` inside `updateCustomer.subflow` (`UpdateCustomer_Compute`) to validate `id`, `name`, and `age` (`400`), check existence (`404`), run native `UPDATE Database.dbo.CUSTOMERS`, and return HTTP `200 OK`.
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE UpdateCustomer_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE custId   INTEGER   CAST(InputLocalEnvironment.REST.Input.Parameters.id AS INTEGER DEFAULT -1);
           DECLARE custName CHARACTER InputRoot.JSON.Data.name;
           DECLARE custAge  INTEGER   InputRoot.JSON.Data.age;

           IF custId IS NULL OR custId <= 0 OR COALESCE(custName, '') = '' OR custAge IS NULL OR custAge <= 0 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.error = 'Valid id, name, and age are required';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.existing[] =
               SELECT C.ID
               FROM Database.dbo.CUSTOMERS AS C
               WHERE C.ID = custId;

           IF NOT EXISTS(Environment.Variables.existing[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404;
               SET OutputRoot.JSON.Data.error = 'Customer not found';
               RETURN TRUE;
           END IF;

           UPDATE Database.dbo.CUSTOMERS AS C
           SET NAME = custName,
               AGE  = custAge
           WHERE C.ID = custId;

           SET OutputRoot.JSON.Data.id   = custId;
           SET OutputRoot.JSON.Data.name = custName;
           SET OutputRoot.JSON.Data.age  = custAge;
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace.
   3-4: Defines `UpdateCustomer_Compute` and its `Main()` entry point.
   6-7: Copies headers and creates the `JSON` output root.
   9-11: Reads path `{id}` alongside JSON body `name` and `age`.
   13-17: Rejects invalid `id`, empty `name`, or invalid `age` with HTTP `400`.
   19-22: Checks `Database.dbo.CUSTOMERS` to confirm the customer exists.
   24-28: Returns HTTP `404` when the customer does not exist.
   30-33: Updates `NAME` and `AGE` using native ESQL `UPDATE`.
   35-38: Returns HTTP `200` with the updated customer JSON.
   ```

9. Implement `DELETE /customers/{id}` inside `deleteCustomer.subflow` (`DeleteCustomer_Compute`) to validate `{id}` (`400`), return `404` when missing, run native `DELETE FROM Database.dbo.CUSTOMERS`, and return HTTP `200 OK`.
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE DeleteCustomer_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE custId INTEGER CAST(InputLocalEnvironment.REST.Input.Parameters.id AS INTEGER DEFAULT -1);

           IF custId IS NULL OR custId <= 0 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.error = 'Invalid customer id';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.existing[] =
               SELECT C.ID
               FROM Database.dbo.CUSTOMERS AS C
               WHERE C.ID = custId;

           IF NOT EXISTS(Environment.Variables.existing[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404;
               SET OutputRoot.JSON.Data.error = 'Customer not found';
               RETURN TRUE;
           END IF;

           DELETE FROM Database.dbo.CUSTOMERS AS C
           WHERE C.ID = custId;

           SET OutputRoot.JSON.Data.message = 'Customer deleted';
           SET OutputRoot.JSON.Data.id      = custId;
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace.
   3-4: Defines `DeleteCustomer_Compute` and its `Main()` entry point.
   6-7: Copies headers and initializes the `JSON` output root.
   9: Reads and casts the path parameter `{id}` to `INTEGER`.
   11-15: Returns HTTP `400` if `{id}` is not a positive integer.
   17-20: Checks whether the customer exists in `Database.dbo.CUSTOMERS`.
   22-26: Returns HTTP `404` if no matching row exists.
   28-29: Deletes the row using native ESQL `DELETE`.
   31-33: Returns HTTP `200` with a confirmation message and deleted `id`.
   ```

Method: Direct Inline HTTP Status Handling (Return 400 / 404 & Error Message Directly)
10. Keep the inline `400` and `404` checks from Steps 5–9, and optionally wrap any database write (`INSERT`, `UPDATE`, `DELETE`) inside a scoped `BEGIN ... END;` block with `DECLARE EXIT HANDLER FOR SQLSTATE LIKE '%'` so SQL/ODBC errors also return clean `400` / `500` JSON directly.
    ```esql
    DECLARE dbFailed BOOLEAN   FALSE;
    DECLARE dbState  CHARACTER '';

    BEGIN
        DECLARE EXIT HANDLER FOR SQLSTATE LIKE '%'
        BEGIN
            SET dbFailed = TRUE;
            SET dbState  = COALESCE(SQLSTATE, '');
        END;

        INSERT INTO Database.dbo.CUSTOMERS (ID, NAME, AGE)
        VALUES (custId, custName, custAge);
    END;

    IF dbFailed THEN
        SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode =
            CASE WHEN dbState = '23000' THEN 400 ELSE 500 END;
        SET OutputRoot.JSON.Data.error = 'Database error (' || dbState || ')';
        RETURN TRUE;
    END IF;
    ```
    ```explain
    1-2: Declares outer flags (`dbFailed`, `dbState`) so the SQL state remains readable after the `BEGIN ... END` block finishes.
    4-9: Declares an inline `EXIT HANDLER` at the top of the inner block to catch any SQL error (`SQLSTATE LIKE '%'`).
    11-12: Executes the native `INSERT`; if SQL fails, the handler captures `SQLSTATE` and exits the inner block cleanly.
    15-20: Maps duplicate/constraint errors (`SQLSTATE = '23000'`) to HTTP `400` and other DB errors to HTTP `500`, returning a clean JSON `error`.
    ```
    > Note: See [Error Handling: THROW, Handlers & ExceptionList](#topic-240) — `DECLARE ... HANDLER` must always be placed at the top of its `BEGIN ... END` block before executable statements.

11. Deploy `CustomerAPI` to your Integration Server (`7800`) and test all five CRUD endpoints plus `400` and `404` responses with `curl`, Postman, or Swagger UI (`http://localhost:7800/customerapi/v1/api-docs`).
    ```bash
    # GET all customers (200)
    curl -i http://localhost:7800/customerapi/v1/customers

    # POST create customer (201) vs invalid/duplicate (400)
    curl -i -X POST http://localhost:7800/customerapi/v1/customers ^
      -H "Content-Type: application/json" ^
      -d "{\"id\":101,\"name\":\"Nour Adel\",\"age\":28}"
    curl -i -X POST http://localhost:7800/customerapi/v1/customers ^
      -H "Content-Type: application/json" ^
      -d "{\"id\":101,\"name\":\"\",\"age\":-5}"

    # GET by ID (200) vs missing (404) vs invalid ID (400)
    curl -i http://localhost:7800/customerapi/v1/customers/101
    curl -i http://localhost:7800/customerapi/v1/customers/999
    curl -i http://localhost:7800/customerapi/v1/customers/abc

    # PUT update (200) & DELETE (200)
    curl -i -X PUT http://localhost:7800/customerapi/v1/customers/101 ^
      -H "Content-Type: application/json" ^
      -d "{\"name\":\"Nour Adel Updated\",\"age\":29}"
    curl -i -X DELETE http://localhost:7800/customerapi/v1/customers/101
    ```
    ```json
    // POST /customers -> HTTP 201 Created
    {
      "id": 101,
      "name": "Nour Adel",
      "age": 28
    }

    // POST /customers (invalid or duplicate) -> HTTP 400 Bad Request
    {
      "error": "Valid id, name, and age are required"
    }

    // GET /customers/999 -> HTTP 404 Not Found
    {
      "error": "Customer not found"
    }
    ```

Method: TryCatch Node & THROW USER EXCEPTION (Centralized Catch Error Handler)
10. Wire `TryCatch` error handling inside each operation `.subflow` (`Input -> TryCatch`, with `Try -> Operation Compute -> Output` and `Catch -> Catch_Error_Compute -> Output`) or generate the shared `Catch` and `Failure` subflows once under `REST API Description > Error Handling`.
    > Note: Generating the shared `Catch` and `Failure` subflows in `REST API Description > Error Handling` lets all five CRUD operations share one `Catch_Error_Compute` node without duplicating `TryCatch` in each subflow.

11. In your operation `Compute` nodes (`POST`, `GET by ID`, `PUT`, `DELETE`), replace the inline `400` / `404` blocks with `THROW USER EXCEPTION MESSAGE 2951 VALUES('<status>', '<message>')` so all validation, not-found, and database errors route straight to the `Catch` branch.
    ```esql
    BROKER SCHEMA com.example.customer

    CREATE COMPUTE MODULE UpdateCustomer_Throw_Compute
        CREATE FUNCTION Main() RETURNS BOOLEAN
        BEGIN
            CALL CopyMessageHeaders();
            CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

            DECLARE custId   INTEGER   CAST(InputLocalEnvironment.REST.Input.Parameters.id AS INTEGER DEFAULT -1);
            DECLARE custName CHARACTER InputRoot.JSON.Data.name;
            DECLARE custAge  INTEGER   InputRoot.JSON.Data.age;

            IF custId IS NULL OR custId <= 0 OR COALESCE(custName, '') = '' OR custAge IS NULL OR custAge <= 0 THEN
                THROW USER EXCEPTION MESSAGE 2951
                    VALUES('400', 'Valid id, name, and age are required');
            END IF;

            SET Environment.Variables.existing[] =
                SELECT C.ID
                FROM Database.dbo.CUSTOMERS AS C
                WHERE C.ID = custId;

            IF NOT EXISTS(Environment.Variables.existing[]) THEN
                THROW USER EXCEPTION MESSAGE 2951
                    VALUES('404', 'Customer not found');
            END IF;

            UPDATE Database.dbo.CUSTOMERS AS C
            SET NAME = custName,
                AGE  = custAge
            WHERE C.ID = custId;

            SET OutputRoot.JSON.Data.id   = custId;
            SET OutputRoot.JSON.Data.name = custName;
            SET OutputRoot.JSON.Data.age  = custAge;
            RETURN TRUE;
        END;
    END MODULE;
    ```
    ```explain
    1-11: Copies headers, initializes `JSON` output, and reads path `{id}` plus body `name` and `age`.
    13-16: Throws `BIP2951` with `'400'` in `Insert[1]` and the error message in `Insert[2]` on invalid input.
    18-21: Checks whether `custId` exists in `Database.dbo.CUSTOMERS`.
    23-26: Throws `BIP2951` with `'404'` and `'Customer not found'` when no row matches.
    28-31: Executes the native `UPDATE`; any ODBC error automatically throws a `DatabaseException` to the `Catch` terminal.
    33-36: Emits the updated customer JSON with HTTP `200 OK`.
    ```
    > Note: Apply the exact same `THROW USER EXCEPTION MESSAGE 2951 VALUES(...)` pattern in `POST` (`VALUES('400', 'Valid id, name, and age are required')` / `VALUES('400', 'Customer ID already exists')`), `GET by ID`, and `DELETE` (`VALUES('400', 'Invalid customer id')` / `VALUES('404', 'Customer not found')`).

12. Implement `Catch_Error_Compute` (`Compute mode` = `LocalEnvironment And Message`) to walk `InputExceptionList.*[1]` downward with `MOVE e LASTCHILD`, map `BIP2951` (`'400'` / `'404'`) and duplicate constraint errors (`23000` -> `400`) or fallback `500`, and return a clean JSON error.
    ```esql
    BROKER SCHEMA com.example.customer

    CREATE COMPUTE MODULE Catch_Error_Compute
        CREATE FUNCTION Main() RETURNS BOOLEAN
        BEGIN
            SET OutputRoot.Properties = InputRoot.Properties;
            CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

            DECLARE status INTEGER   500;
            DECLARE msg    CHARACTER 'Unexpected error';
            DECLARE e      REFERENCE TO InputExceptionList.*[1];

            WHILE LASTMOVE(e) DO
                IF e.Number IS NOT NULL THEN
                    IF e.Number = 2951 AND e.Insert[1].Text IN ('400', '404') THEN
                        SET status = CAST(e.Insert[1].Text AS INTEGER DEFAULT 500);
                        SET msg    = COALESCE(e.Insert[2].Text, msg);
                    ELSEIF e.Insert[1].Text = '23000' THEN
                        SET status = 400;
                        SET msg    = 'Customer ID already exists';
                    ELSEIF e.Insert[1].Text IS NOT NULL THEN
                        SET msg    = e.Insert[1].Text;
                    END IF;
                END IF;
                MOVE e LASTCHILD;
            END WHILE;

            SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = status;
            SET OutputRoot.JSON.Data.error = msg;
            RETURN TRUE;
        END;
    END MODULE;
    ```
    ```explain
    1-7: Preserves `Properties` and creates the `JSON` output root on the `Catch` branch.
    9-11: Sets default HTTP `500` status and points `REFERENCE e` to `InputExceptionList.*[1]`.
    13-26: Walks down `InputExceptionList` with `MOVE e LASTCHILD`; guarding with `IF e.Number IS NOT NULL` reads `BIP2951` (`400`/`404` + message), SQL duplicate constraints (`23000` -> `400`), or fallback error text without being overwritten by child `Insert` leaf nodes.
    28-30: Sets `ReplyStatusCode` on `OutputLocalEnvironment` and returns `{ "error": "..." }` JSON.
    ```
    > Note: Checking `IF e.Number IS NOT NULL THEN` inside `WHILE LASTMOVE(e) DO` prevents child `Insert` leaf nodes from overwriting the extracted status or message.

13. Deploy `CustomerAPI` and verify with `curl` or Postman that thrown `400`, `404`, and database exceptions are caught by `Catch_Error_Compute` and return the matching HTTP status code and JSON `error` message.
    ```bash
    # Trigger 400 validation exception (BIP2951)
    curl -i -X PUT http://localhost:7800/customerapi/v1/customers/abc ^
      -H "Content-Type: application/json" ^
      -d "{\"name\":\"Mona\",\"age\":26}"

    # Trigger 404 not-found exception (BIP2951)
    curl -i http://localhost:7800/customerapi/v1/customers/999

    # Trigger 400 duplicate ID exception (BIP2951 or SQLSTATE 23000)
    curl -i -X POST http://localhost:7800/customerapi/v1/customers ^
      -H "Content-Type: application/json" ^
      -d "{\"id\":1,\"name\":\"Duplicate\",\"age\":30}"
    ```
    ```json
    // PUT /customers/abc -> HTTP 400 Bad Request
    {
      "error": "Valid id, name, and age are required"
    }

    // GET /customers/999 -> HTTP 404 Not Found
    {
      "error": "Customer not found"
    }
    ```

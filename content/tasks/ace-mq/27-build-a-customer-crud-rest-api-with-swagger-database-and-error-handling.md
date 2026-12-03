---
topic: ACE & MQ
title: Build a Customer CRUD REST API with Swagger, Database, and Error Handling
badge: High Priority
---

1. Create the `dbo.CUSTOMERS` table (`ID`, `NAME`, `AGE`) with sample seed rows in SQL Server, and confirm your 64-bit ODBC System DSN (`<DSN_Name>`) and ACE database credentials (`mqsisetdbparms` or `mqsicredentials` vault) are configured.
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
   1-5: Creates the `dbo.CUSTOMERS` table with primary key `ID`, non-null `NAME`, and `AGE` constrained between `1` and `150`.
   6: SQL Server batch separator (`GO`) committing the `CREATE TABLE` DDL before inserting sample data.
   8-10: Inserts three seed customer records (`ID` `1`, `2`, `3`) for immediate REST API testing.
   11: Commits the seed `INSERT` batch.
   13: Verifies that `dbo.CUSTOMERS` exists and returns the initial rows ordered by `ID`.
   ```
   > Note: See [Connect ACE to SQL Server on Windows (64-bit ODBC)](#topic-216) and [Configure Database Credentials, Verify with mqsicvp, and Query SQL Server](#topic-218) to register `<DSN_Name>`. If using MySQL or PostgreSQL instead of SQL Server, remove `dbo.` / `GO` and use `VARCHAR(100)`.

2. Download `customer-api-swagger.json` (or copy it directly) to define the Swagger 2.0 specification for all five Customer CRUD endpoints (`GET /customers`, `POST /customers`, `GET /customers/{id}`, `PUT /customers/{id}`, `DELETE /customers/{id}`) and their request/error models.
   ```json filename="customer-api-swagger.json"
   {
     "swagger": "2.0",
     "info": {
       "title": "Customer CRUD API",
       "version": "1.0.0",
       "description": "Sample Customer CRUD REST API for IBM ACE with ESQL, ODBC Database, and Error Handling."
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
             "example": "Customer deleted successfully"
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
           "status": {
             "type": "integer",
             "format": "int32",
             "example": 404
           },
           "error": {
             "type": "string",
             "example": "Not Found"
           },
           "message": {
             "type": "string",
             "example": "Customer with ID 999 was not found"
           },
           "bipCode": {
             "type": "integer",
             "format": "int32",
             "example": 2951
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
   245-267: Defines `ErrorResponse` used by both direct `400`/`404` responses and centralized `Catch` error handlers (`bipCode`).
   ```
   > Note: Swagger 2.0 JSON imports directly into ACE 11, 12, and 13 Toolkit, Swagger UI (`http://localhost:7800/customerapi/v1/api-docs`), and Postman. Use the **Download** button to save `customer-api-swagger.json` or **Copy** to paste it into your project.

3. In ACE Toolkit, click `File > New > REST API`, enter `CustomerAPI`, select `Import resources and operations defined in a Swagger document`, browse to `customer-api-swagger.json`, and click `Create Subflow` next to all five operations (`getAllCustomers`, `createCustomer`, `getCustomerById`, `updateCustomer`, `deleteCustomer`) in the `REST API Description` editor.
   > Note: See [ACE REST API Projects (OpenAPI/Swagger), Subflows, and RESTRequest Nodes](#topic-254). Never place `HTTPInput` or `HTTPReply` inside an operation `.subflow` because ACE's generated REST router flow handles receiving HTTP requests and sending replies automatically.

4. Open each generated operation `.subflow`, place a `Compute` node between the `Input` and `Output` terminals (`Input -> Compute -> Output`), set `Basic > Data source` to `<DSN_Name>`, and set `Basic > Compute mode` to `LocalEnvironment And Message`.
   > Note: Leaving `Compute mode` at its default `Message` causes ACE to discard `OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode` and return `200 OK` even when setting `201`, `400`, `404`, or `500`.

5. Implement `POST /customers` inside `createCustomer.subflow` (`CreateCustomer_Compute`) to validate `id`, `name`, and `age`, reject duplicate `ID` values with HTTP `400`, execute a parameterized `PASSTHRU` `INSERT`, and return HTTP `201 Created`.
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE CreateCustomer_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE rawId    CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.id   AS CHARACTER), ''));
           DECLARE custName CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.name AS CHARACTER), ''));
           DECLARE rawAge   CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.age  AS CHARACTER), ''));

           DECLARE custId  INTEGER CAST(rawId  AS INTEGER DEFAULT -1);
           DECLARE custAge INTEGER CAST(rawAge AS INTEGER DEFAULT -1);

           IF custId <= 0 OR custName = '' OR custAge <= 0 OR custAge > 150 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.status  = 400;
               SET OutputRoot.JSON.Data.error   = 'Bad Request';
               SET OutputRoot.JSON.Data.message = 'Valid positive id, non-empty name, and age (1-150) are required';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.existing[] = PASSTHRU(
               'SELECT ID FROM dbo.CUSTOMERS WHERE ID = ?',
               custId
           );

           IF EXISTS(Environment.Variables.existing[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.status  = 400;
               SET OutputRoot.JSON.Data.error   = 'Bad Request';
               SET OutputRoot.JSON.Data.message = 'Customer with ID ' || CAST(custId AS CHARACTER) || ' already exists';
               RETURN TRUE;
           END IF;

           PASSTHRU(
               'INSERT INTO dbo.CUSTOMERS (ID, NAME, AGE) VALUES (?, ?, ?)'
               VALUES(custId, custName, custAge)
           );

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 201;
           SET OutputRoot.JSON.Data.id   = custId;
           SET OutputRoot.JSON.Data.name = custName;
           SET OutputRoot.JSON.Data.age  = custAge;
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema grouping all Customer REST API ESQL modules.
   3-4: Defines `CreateCustomer_Compute` and its entry-point `Main()` function.
   6-8: Preserves `Properties`, sets `Content-Type: application/json`, and attaches a `JSON` output parser domain.
   10-12: Safely coerces incoming JSON fields to trimmed `CHARACTER` strings before integer conversion to avoid `COALESCE` type-mismatch errors.
   14-15: Parses `custId` and `custAge` as `INTEGER`, falling back to `-1` when missing or non-numeric.
   17-23: Rejects invalid or out-of-range inputs with HTTP `400 Bad Request` and a clear JSON error payload.
   25-28: Checks via parameterized `PASSTHRU` whether a customer with `custId` already exists in `dbo.CUSTOMERS`.
   30-36: Returns HTTP `400 Bad Request` when a duplicate `ID` is detected.
   38-41: Inserts the new customer row using bound `?` parameters (`VALUES(...)` without a preceding comma).
   43-47: Sets HTTP `201 Created`, echoes the created customer JSON, and propagates the response.
   ```

6. Implement `GET /customers` inside `getAllCustomers.subflow` (`GetAllCustomers_Compute`) to select all rows from `dbo.CUSTOMERS`, wrap them in a root `JSON.Array` (`Data`), and return HTTP `200 OK` (or `[]` when empty).
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE GetAllCustomers_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           SET Environment.Variables.customers[] = PASSTHRU(
               'SELECT ID, NAME, AGE FROM dbo.CUSTOMERS ORDER BY ID'
           );

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200;
           CREATE FIELD OutputRoot.JSON.Data IDENTITY (JSON.Array)Data;

           DECLARE i INTEGER 1;
           FOR row AS Environment.Variables.customers[] DO
               SET OutputRoot.JSON.Data.Item[i].id   = CAST(row.ID  AS INTEGER);
               SET OutputRoot.JSON.Data.Item[i].name = row.NAME;
               SET OutputRoot.JSON.Data.Item[i].age  = CAST(row.AGE AS INTEGER);
               SET i = i + 1;
           END FOR;

           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace.
   3-4: Defines `GetAllCustomers_Compute` and its `Main()` entry point.
   6-8: Preserves `Properties`, sets `Content-Type: application/json`, and creates the `JSON` output root.
   10-12: Queries all customer rows ordered by `ID` into `Environment.Variables.customers[]`.
   14-15: Sets HTTP `200 OK` and marks `OutputRoot.JSON.Data` as `JSON.Array` so ACE emits `[...]` instead of `{"Item": ...}`.
   17-23: Iterates over all returned rows (1-based `Item[i]`), casting `ID` and `AGE` to JSON integers; produces `[]` when zero rows match.
   25: Propagates the JSON array response to the REST reply flow.
   ```
   > Note: See [Arrays, CARDINALITY & JSON.Array](#topic-228) — `CREATE FIELD OutputRoot.JSON.Data IDENTITY (JSON.Array)Data;` is mandatory so ACE serializes a top-level JSON array (`[]`).

7. Implement `GET /customers/{id}` inside `getCustomerById.subflow` (`GetCustomerById_Compute`) to read `InputLocalEnvironment.REST.Input.Parameters.id`, validate the numeric `ID` (`400`), return `404` if missing, or return the customer JSON (`200`).
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE GetCustomerById_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE rawId  CHARACTER TRIM(COALESCE(CAST(InputLocalEnvironment.REST.Input.Parameters.id AS CHARACTER), ''));
           DECLARE custId INTEGER   CAST(rawId AS INTEGER DEFAULT -1);

           IF custId <= 0 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.status  = 400;
               SET OutputRoot.JSON.Data.error   = 'Bad Request';
               SET OutputRoot.JSON.Data.message = 'Customer id path parameter must be a positive integer';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.cust[] = PASSTHRU(
               'SELECT ID, NAME, AGE FROM dbo.CUSTOMERS WHERE ID = ?',
               custId
           );

           IF NOT EXISTS(Environment.Variables.cust[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404;
               SET OutputRoot.JSON.Data.status  = 404;
               SET OutputRoot.JSON.Data.error   = 'Not Found';
               SET OutputRoot.JSON.Data.message = 'Customer with ID ' || CAST(custId AS CHARACTER) || ' was not found';
               RETURN TRUE;
           END IF;

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200;
           SET OutputRoot.JSON.Data.id   = CAST(Environment.Variables.cust[1].ID  AS INTEGER);
           SET OutputRoot.JSON.Data.name = Environment.Variables.cust[1].NAME;
           SET OutputRoot.JSON.Data.age  = CAST(Environment.Variables.cust[1].AGE AS INTEGER);
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace.
   3-4: Defines `GetCustomerById_Compute` and its `Main()` function.
   6-8: Copies `Properties`, sets `Content-Type: application/json`, and creates the `JSON` domain.
   10-11: Reads `{id}` from `InputLocalEnvironment.REST.Input.Parameters.id` and parses it as `INTEGER` (`-1` on failure).
   13-19: Returns HTTP `400 Bad Request` when the path `{id}` is missing, zero, negative, or non-numeric.
   21-24: Looks up the customer row in `dbo.CUSTOMERS` using a bound `?` parameter.
   26-32: Returns HTTP `404 Not Found` with an error message when no matching customer row exists.
   34-38: Returns HTTP `200 OK` with the customer's `id`, `name`, and `age`.
   ```

8. Implement `PUT /customers/{id}` inside `updateCustomer.subflow` (`UpdateCustomer_Compute`) to validate path `id` plus body `name`/`age` (`400`), return `404` if the customer does not exist, execute `PASSTHRU` `UPDATE`, and return HTTP `200 OK`.
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE UpdateCustomer_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE rawId    CHARACTER TRIM(COALESCE(CAST(InputLocalEnvironment.REST.Input.Parameters.id AS CHARACTER), ''));
           DECLARE custId   INTEGER   CAST(rawId AS INTEGER DEFAULT -1);
           DECLARE custName CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.name AS CHARACTER), ''));
           DECLARE rawAge   CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.age  AS CHARACTER), ''));
           DECLARE custAge  INTEGER   CAST(rawAge AS INTEGER DEFAULT -1);

           IF custId <= 0 OR custName = '' OR custAge <= 0 OR custAge > 150 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.status  = 400;
               SET OutputRoot.JSON.Data.error   = 'Bad Request';
               SET OutputRoot.JSON.Data.message = 'Valid path id, non-empty name, and age (1-150) are required';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.existing[] = PASSTHRU(
               'SELECT ID FROM dbo.CUSTOMERS WHERE ID = ?',
               custId
           );

           IF NOT EXISTS(Environment.Variables.existing[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404;
               SET OutputRoot.JSON.Data.status  = 404;
               SET OutputRoot.JSON.Data.error   = 'Not Found';
               SET OutputRoot.JSON.Data.message = 'Customer with ID ' || CAST(custId AS CHARACTER) || ' was not found';
               RETURN TRUE;
           END IF;

           PASSTHRU(
               'UPDATE dbo.CUSTOMERS SET NAME = ?, AGE = ? WHERE ID = ?'
               VALUES(custName, custAge, custId)
           );

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200;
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
   6-8: Copies `Properties`, sets `Content-Type: application/json`, and attaches `JSON` output.
   10-14: Extracts path `{id}` alongside JSON body `name` and `age` using null-safe string-then-integer casting.
   16-22: Rejects invalid `id`, empty `name`, or invalid `age` with HTTP `400 Bad Request`.
   24-27: Verifies whether the target customer row exists in `dbo.CUSTOMERS`.
   29-35: Returns HTTP `404 Not Found` if no row matches `custId`.
   37-40: Updates `NAME` and `AGE` using parameterized `PASSTHRU` `VALUES(...)`.
   42-46: Returns HTTP `200 OK` with the updated customer JSON object.
   ```

9. Implement `DELETE /customers/{id}` inside `deleteCustomer.subflow` (`DeleteCustomer_Compute`) to validate path `id` (`400`), return `404` when missing, execute `PASSTHRU` `DELETE`, and return HTTP `200 OK`.
   ```esql
   BROKER SCHEMA com.example.customer

   CREATE COMPUTE MODULE DeleteCustomer_Compute
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           SET OutputRoot.Properties = InputRoot.Properties;
           SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
           CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

           DECLARE rawId  CHARACTER TRIM(COALESCE(CAST(InputLocalEnvironment.REST.Input.Parameters.id AS CHARACTER), ''));
           DECLARE custId INTEGER   CAST(rawId AS INTEGER DEFAULT -1);

           IF custId <= 0 THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
               SET OutputRoot.JSON.Data.status  = 400;
               SET OutputRoot.JSON.Data.error   = 'Bad Request';
               SET OutputRoot.JSON.Data.message = 'Customer id path parameter must be a positive integer';
               RETURN TRUE;
           END IF;

           SET Environment.Variables.existing[] = PASSTHRU(
               'SELECT ID FROM dbo.CUSTOMERS WHERE ID = ?',
               custId
           );

           IF NOT EXISTS(Environment.Variables.existing[]) THEN
               SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 404;
               SET OutputRoot.JSON.Data.status  = 404;
               SET OutputRoot.JSON.Data.error   = 'Not Found';
               SET OutputRoot.JSON.Data.message = 'Customer with ID ' || CAST(custId AS CHARACTER) || ' was not found';
               RETURN TRUE;
           END IF;

           PASSTHRU(
               'DELETE FROM dbo.CUSTOMERS WHERE ID = ?'
               VALUES(custId)
           );

           SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200;
           SET OutputRoot.JSON.Data.message = 'Customer deleted successfully';
           SET OutputRoot.JSON.Data.id      = custId;
           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace.
   3-4: Defines `DeleteCustomer_Compute` and its `Main()` entry point.
   6-8: Preserves `Properties`, sets `Content-Type: application/json`, and creates the `JSON` output root.
   10-11: Reads and parses the `{id}` path parameter.
   13-19: Returns HTTP `400 Bad Request` when `{id}` is not a positive integer.
   21-24: Checks `dbo.CUSTOMERS` to confirm the customer exists before deleting.
   26-32: Returns HTTP `404 Not Found` if `custId` does not exist.
   34-37: Deletes the row using parameterized `PASSTHRU` `DELETE`.
   39-42: Returns HTTP `200 OK` with a confirmation message and deleted `id`.
   ```

Method: Direct Inline HTTP Status Handling (Return 400 / 404 & Error Message Directly)
10. Keep the direct `400` and `404` response branches in Steps 5–9, and wrap `PASSTHRU` SQL calls inside a scoped `BEGIN ... END;` block with `DECLARE EXIT HANDLER FOR SQLSTATE LIKE '%'` so database constraint violations (`SQLSTATE = '23000'`) or ODBC failures also return clean HTTP `400` / `500` JSON directly without propagating an unhandled exception.
    ```esql
    BROKER SCHEMA com.example.customer

    CREATE COMPUTE MODULE CreateCustomer_InlineHandler_Compute
        CREATE FUNCTION Main() RETURNS BOOLEAN
        BEGIN
            SET OutputRoot.Properties = InputRoot.Properties;
            SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
            CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

            DECLARE rawId    CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.id   AS CHARACTER), ''));
            DECLARE custName CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.name AS CHARACTER), ''));
            DECLARE rawAge   CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.age  AS CHARACTER), ''));

            DECLARE custId  INTEGER CAST(rawId  AS INTEGER DEFAULT -1);
            DECLARE custAge INTEGER CAST(rawAge AS INTEGER DEFAULT -1);

            IF custId <= 0 OR custName = '' OR custAge <= 0 OR custAge > 150 THEN
                SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
                SET OutputRoot.JSON.Data.status  = 400;
                SET OutputRoot.JSON.Data.error   = 'Bad Request';
                SET OutputRoot.JSON.Data.message = 'Valid positive id, non-empty name, and age (1-150) are required';
                RETURN TRUE;
            END IF;

            DECLARE dbFailed BOOLEAN   FALSE;
            DECLARE dbState  CHARACTER '';
            DECLARE dbText   CHARACTER '';

            BEGIN
                DECLARE EXIT HANDLER FOR SQLSTATE LIKE '%'
                BEGIN
                    SET dbFailed = TRUE;
                    SET dbState  = COALESCE(SQLSTATE, '');
                    SET dbText   = COALESCE(SQLERRORTEXT, 'Database operation failed');
                END;

                PASSTHRU(
                    'INSERT INTO dbo.CUSTOMERS (ID, NAME, AGE) VALUES (?, ?, ?)'
                    VALUES(custId, custName, custAge)
                );
            END;

            IF dbFailed THEN
                IF dbState = '23000' THEN
                    SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 400;
                    SET OutputRoot.JSON.Data.status  = 400;
                    SET OutputRoot.JSON.Data.error   = 'Bad Request';
                    SET OutputRoot.JSON.Data.message = 'Customer ID already exists or violates constraints';
                ELSE
                    SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 500;
                    SET OutputRoot.JSON.Data.status  = 500;
                    SET OutputRoot.JSON.Data.error   = 'Internal Server Error';
                    SET OutputRoot.JSON.Data.message = dbText;
                END IF;
                RETURN TRUE;
            END IF;

            SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 201;
            SET OutputRoot.JSON.Data.id   = custId;
            SET OutputRoot.JSON.Data.name = custName;
            SET OutputRoot.JSON.Data.age  = custAge;
            RETURN TRUE;
        END;
    END MODULE;
    ```
    ```explain
    1-23: Sets JSON response headers and performs inline input validation returning HTTP `400` immediately on invalid fields.
    25-27: Declares outer-scoped status flags (`dbFailed`, `dbState`, `dbText`) so error details remain readable after the scoped block exits.
    29-35: Declares an inline `EXIT HANDLER` at the very top of its `BEGIN ... END` block to catch any ODBC/SQL error (`SQLSTATE LIKE '%'`).
    37-41: Runs the parameterized `INSERT`; on SQL failure, the handler records `SQLSTATE` / `SQLERRORTEXT` and exits the inner block cleanly.
    43-56: Maps constraint violations (`SQLSTATE = '23000'`) to HTTP `400` and unexpected database failures to HTTP `500` JSON.
    58-62: Returns HTTP `201 Created` with the inserted customer JSON when `dbFailed` is `FALSE`.
    ```
    > Note: See [Error Handling: THROW, Handlers & ExceptionList](#topic-240) — every `DECLARE ... HANDLER` must appear at the top of its `BEGIN ... END` block after local declarations and before any executable statement.

11. Deploy `CustomerAPI` to your Integration Server (`7800`) and test all five CRUD operations plus HTTP `400` and `404` responses using `curl`, Postman, or Swagger UI (`http://localhost:7800/customerapi/v1/api-docs`).
    ```bash
    # 1. GET all customers (HTTP 200)
    curl -i http://localhost:7800/customerapi/v1/customers

    # 2. POST create a customer (HTTP 201)
    curl -i -X POST http://localhost:7800/customerapi/v1/customers ^
      -H "Content-Type: application/json" ^
      -d "{\"id\":101,\"name\":\"Nour Adel\",\"age\":28}"

    # 3. POST invalid / duplicate customer (HTTP 400)
    curl -i -X POST http://localhost:7800/customerapi/v1/customers ^
      -H "Content-Type: application/json" ^
      -d "{\"id\":101,\"name\":\"\",\"age\":-5}"

    # 4. GET by ID (HTTP 200) vs missing ID (HTTP 404) vs non-numeric ID (HTTP 400)
    curl -i http://localhost:7800/customerapi/v1/customers/101
    curl -i http://localhost:7800/customerapi/v1/customers/999
    curl -i http://localhost:7800/customerapi/v1/customers/abc

    # 5. PUT update existing customer (HTTP 200) vs missing ID (HTTP 404)
    curl -i -X PUT http://localhost:7800/customerapi/v1/customers/101 ^
      -H "Content-Type: application/json" ^
      -d "{\"name\":\"Nour Adel Updated\",\"age\":29}"
    curl -i -X PUT http://localhost:7800/customerapi/v1/customers/999 ^
      -H "Content-Type: application/json" ^
      -d "{\"name\":\"Ghost\",\"age\":30}"

    # 6. DELETE customer (HTTP 200) vs already deleted / missing ID (HTTP 404)
    curl -i -X DELETE http://localhost:7800/customerapi/v1/customers/101
    curl -i -X DELETE http://localhost:7800/customerapi/v1/customers/101
    ```
    ```json
    // POST /customers -> HTTP 201 Created
    {
      "id": 101,
      "name": "Nour Adel",
      "age": 28
    }

    // POST /customers (invalid body) -> HTTP 400 Bad Request
    {
      "status": 400,
      "error": "Bad Request",
      "message": "Valid positive id, non-empty name, and age (1-150) are required"
    }

    // GET /customers/999 -> HTTP 404 Not Found
    {
      "status": 404,
      "error": "Not Found",
      "message": "Customer with ID 999 was not found"
    }
    ```

Method: TryCatch Node & THROW USER EXCEPTION (Centralized Catch Error Handler)
10. Wire exception-based handling either inside each operation `.subflow` (`Input -> TryCatch`, with `Try -> Operation Compute -> Output` and `Catch -> Catch_Error_Compute -> Output`) or once at the API level by generating the `Catch` and `Failure` error handler subflows under `REST API Description > Error Handling`.
    > Note: Generating the shared `Catch` and `Failure` subflows in `REST API Description > Error Handling` lets all five CRUD operations reuse a single `Catch_Error_Compute` node without repeating `TryCatch` wiring in every subflow, while a per-subflow `TryCatch` node gives operation-level recovery control.

11. In your operation `Compute` nodes (`POST`, `GET by ID`, `PUT`, `DELETE`), replace the inline `400` and `404` JSON return blocks with `THROW USER EXCEPTION MESSAGE 2951 VALUES('<status>', '<message>')` and let database exceptions propagate naturally to the `Catch` branch.
    ```esql
    BROKER SCHEMA com.example.customer

    CREATE COMPUTE MODULE UpdateCustomer_Throw_Compute
        CREATE FUNCTION Main() RETURNS BOOLEAN
        BEGIN
            SET OutputRoot.Properties = InputRoot.Properties;
            SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
            CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

            DECLARE rawId    CHARACTER TRIM(COALESCE(CAST(InputLocalEnvironment.REST.Input.Parameters.id AS CHARACTER), ''));
            DECLARE custId   INTEGER   CAST(rawId AS INTEGER DEFAULT -1);
            DECLARE custName CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.name AS CHARACTER), ''));
            DECLARE rawAge   CHARACTER TRIM(COALESCE(CAST(InputRoot.JSON.Data.age  AS CHARACTER), ''));
            DECLARE custAge  INTEGER   CAST(rawAge AS INTEGER DEFAULT -1);

            IF custId <= 0 OR custName = '' OR custAge <= 0 OR custAge > 150 THEN
                THROW USER EXCEPTION
                    MESSAGE 2951
                    VALUES('400', 'Valid path id, non-empty name, and age (1-150) are required');
            END IF;

            SET Environment.Variables.existing[] = PASSTHRU(
                'SELECT ID FROM dbo.CUSTOMERS WHERE ID = ?',
                custId
            );

            IF NOT EXISTS(Environment.Variables.existing[]) THEN
                THROW USER EXCEPTION
                    MESSAGE 2951
                    VALUES('404', 'Customer with ID ' || CAST(custId AS CHARACTER) || ' was not found');
            END IF;

            PASSTHRU(
                'UPDATE dbo.CUSTOMERS SET NAME = ?, AGE = ? WHERE ID = ?'
                VALUES(custName, custAge, custId)
            );

            SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200;
            SET OutputRoot.JSON.Data.id   = custId;
            SET OutputRoot.JSON.Data.name = custName;
            SET OutputRoot.JSON.Data.age  = custAge;
            RETURN TRUE;
        END;
    END MODULE;
    ```
    ```explain
    1-14: Sets JSON headers and safely parses path `{id}` plus JSON `name` and `age`.
    16-20: Aborts execution immediately on invalid input by throwing `BIP2951` with `'400'` in `Insert[1]` and the validation message in `Insert[2]`.
    22-25: Checks whether `custId` exists in `dbo.CUSTOMERS`.
    27-31: Throws `BIP2951` with `'404'` in `Insert[1]` and the not-found message in `Insert[2]` so `TryCatch.Catch` or the REST `Catch` handler formats the reply.
    33-36: Updates the record; any unexpected ODBC failure throws a `DatabaseException` caught by the same handler.
    38-42: Emits HTTP `200 OK` with the updated customer JSON on success.
    ```
    > Note: Apply the exact same `THROW USER EXCEPTION MESSAGE 2951 VALUES(...)` pattern in `POST` (`VALUES('400', 'Valid positive id, non-empty name, and age (1-150) are required')` and `VALUES('400', 'Customer with ID ... already exists')`), `GET by ID`, and `DELETE` (`VALUES('400', 'Customer id path parameter must be a positive integer')` and `VALUES('404', 'Customer with ID ... was not found')`).

12. Implement the centralized `Catch_Error_Compute` module (`Compute mode` = `LocalEnvironment And Message`) to traverse `InputExceptionList.*[1]` downward with `MOVE e LASTCHILD`, map `BIP2951` (`'400'`/`'404'`) and `DatabaseException` duplicate constraints (`23000` -> `400`) or unexpected faults (`500`), and return a consistent JSON error payload.
    ```esql
    BROKER SCHEMA com.example.customer

    CREATE COMPUTE MODULE Catch_Error_Compute
        CREATE FUNCTION Main() RETURNS BOOLEAN
        BEGIN
            SET OutputRoot.Properties = InputRoot.Properties;
            SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
            CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

            DECLARE bipCode   INTEGER   0;
            DECLARE errText   CHARACTER 'Unexpected server error';
            DECLARE firstArg  CHARACTER '';
            DECLARE secondArg CHARACTER '';
            DECLARE thirdArg  CHARACTER '';
            DECLARE e         REFERENCE TO InputExceptionList.*[1];

            WHILE LASTMOVE(e) DO
                IF e.Number IS NOT NULL THEN
                    SET bipCode   = e.Number;
                    SET firstArg  = COALESCE(CAST(e.Insert[1].Text AS CHARACTER), '');
                    SET secondArg = COALESCE(CAST(e.Insert[2].Text AS CHARACTER), '');
                    SET thirdArg  = COALESCE(CAST(e.Insert[3].Text AS CHARACTER), '');
                    IF thirdArg <> '' THEN
                        SET errText = thirdArg;
                    ELSEIF e.Insert[1].Text IS NOT NULL THEN
                        SET errText = e.Insert[1].Text;
                    ELSEIF e.Text IS NOT NULL THEN
                        SET errText = e.Text;
                    END IF;
                END IF;
                MOVE e LASTCHILD;
            END WHILE;

            DECLARE httpStatus INTEGER 500;
            DECLARE errorLabel CHARACTER 'Internal Server Error';

            IF bipCode = 2951 AND firstArg IN ('400', '404') THEN
                SET httpStatus = CAST(firstArg AS INTEGER DEFAULT 500);
                IF secondArg <> '' THEN
                    SET errText = secondArg;
                END IF;
                SET errorLabel = CASE httpStatus
                    WHEN 400 THEN 'Bad Request'
                    WHEN 404 THEN 'Not Found'
                    ELSE 'Internal Server Error'
                END;
            ELSEIF CONTAINS(firstArg, '23000') OR CONTAINS(errText, 'PRIMARY KEY') THEN
                SET httpStatus = 400;
                SET errorLabel = 'Bad Request';
                SET errText    = 'Customer ID already exists or violates database constraints';
            END IF;

            SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = httpStatus;
            SET OutputRoot.JSON.Data.status  = httpStatus;
            SET OutputRoot.JSON.Data.error   = errorLabel;
            SET OutputRoot.JSON.Data.bipCode = bipCode;
            SET OutputRoot.JSON.Data.message = errText;
            RETURN TRUE;
        END;
    END MODULE;
    ```
    ```explain
    1-8: Sets JSON headers and initializes the JSON output tree on the `Catch` branch.
    10-15: Initializes defaults and binds `REFERENCE e` to the root exception element inside `InputExceptionList.*[1]`.
    17-32: Walks down the nested exception tree via `MOVE e LASTCHILD`; guarding with `IF e.Number IS NOT NULL` captures the deepest exception (`BIP` code and inserts) without being overwritten by child `Insert` leaf nodes.
    34-35: Defaults unhandled runtime faults to HTTP `500 Internal Server Error`.
    37-46: Translates `BIP2951` user exceptions (`'400'` or `'404'` in `Insert[1]`) into the matching HTTP status code, reason label, and human-readable `Insert[2]` message.
    47-51: Translates `DatabaseException` primary-key or constraint violations (`SQLSTATE '23000'`) into HTTP `400 Bad Request`.
    53-58: Sets `ReplyStatusCode` on `OutputLocalEnvironment` and returns the structured error JSON including `bipCode`.
    ```
    > Note: Checking `IF e.Number IS NOT NULL THEN` inside the `WHILE LASTMOVE(e)` loop prevents child `Insert` leaf elements (which have no `Number`) from clearing or overwriting the deepest exception values.

13. Deploy `CustomerAPI` and verify with `curl` or Postman that thrown `400`, `404`, and `DatabaseException` errors are caught by `Catch_Error_Compute` and returned with the matching HTTP status code and `bipCode`.
    ```bash
    # Trigger 400 validation exception (BIP2951)
    curl -i -X PUT http://localhost:7800/customerapi/v1/customers/abc ^
      -H "Content-Type: application/json" ^
      -d "{\"name\":\"Mona\",\"age\":26}"

    # Trigger 404 not-found exception (BIP2951)
    curl -i http://localhost:7800/customerapi/v1/customers/999

    # Trigger 400 duplicate ID exception (BIP2951 or DatabaseException SQLSTATE 23000)
    curl -i -X POST http://localhost:7800/customerapi/v1/customers ^
      -H "Content-Type: application/json" ^
      -d "{\"id\":1,\"name\":\"Duplicate\",\"age\":30}"
    ```
    ```json
    // PUT /customers/abc -> HTTP 400 Bad Request (Catch_Error_Compute)
    {
      "status": 400,
      "error": "Bad Request",
      "bipCode": 2951,
      "message": "Valid path id, non-empty name, and age (1-150) are required"
    }

    // GET /customers/999 -> HTTP 404 Not Found (Catch_Error_Compute)
    {
      "status": 404,
      "error": "Not Found",
      "bipCode": 2951,
      "message": "Customer with ID 999 was not found"
    }
    ```

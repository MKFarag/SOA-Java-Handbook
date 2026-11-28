---
id: topic-254
slug: ace-rest-api-openapi-swagger
topicNumber: 157
title: "ACE REST API Projects (OpenAPI/Swagger), Subflows, and RESTRequest Nodes"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport & Integration Nodes (MQ, HTTP & File)'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Build contract-first REST API Projects from OpenAPI/Swagger specs with operation subflows, read REST parameters in ESQL, and call external APIs with RESTRequest and RESTAsyncRequest."
object: "REST API Project & RESTRequest"
action: "Design, Implement & Call OpenAPI REST APIs"
commandName: "REST API Project, RESTRequest & RESTAsyncRequest"
synonyms:
  - "rest api project ace"
  - "openapi swagger ace"
  - "swagger 2.0 openapi 3.0 ace"
  - "rest api editor"
  - "rest subflow operation"
  - "rest.input.parameters"
  - "httpinput vs rest api"
  - "restrequest node"
  - "restasyncrequest"
  - "restasyncresponse"
  - "base url override restrequest"
---
# ACE REST API Projects (OpenAPI/Swagger), Subflows, and RESTRequest Nodes

An **ACE REST API Project** generates API routing automatically from an **OpenAPI 3.0** (`openapi.yaml` / `.json`) or **Swagger 2.0** (`swagger.json`) contract, while **`RESTRequest`** and **`RESTAsyncRequest`** consume external OpenAPI APIs without hand-coding raw URLs or headers.

---

## 1. `HTTPInput` / `HTTPRequest` vs. REST API Project / `RESTRequest`

| Need | Raw HTTP Nodes | ACE REST API Project & REST Nodes |
| :--- | :--- | :--- |
| **Provider Project** | Standard Application with `.msgflow` | **REST API Project** backed by OpenAPI 3.0 / Swagger 2.0 |
| **Request Routing** | Manual `Path suffix` on **`HTTPInput`** | Auto-generated main `.msgflow` dispatches to operation `.subflow` |
| **Path & Query Params** | `QueryString` + manual URL split | Auto-populated under `REST.Input.Parameters` |
| **Outbound REST Call** | **`HTTPRequest`** (generic HTTP) | **`RESTRequest`** or **`RESTAsyncRequest`** (typed by OpenAPI operation) |
| **When to Choose** | Quick single endpoints or non-OpenAPI URLs | Multi-endpoint APIs needing Swagger UI, typed schemas, or operation routing |

*(See [HTTP & REST Nodes: HTTPInput, HTTPReply, and HTTPRequest](#topic-159) for standalone HTTP node setup.)*

---

## 2. Internal REST API Flow Architecture

When you build a REST API Project in ACE Toolkit, ACE owns the outer message flow wrapper and invokes your individual operation subflows behind the scenes:

```text
  HTTP Request (:7800/orders/v1/items/42)
     │
     ▼
  [Generated <RestApiName>.msgflow]   <── Matches HTTP method + resource path
     │                                    Parses path, query, and JSON body
     ├──(Operation: getItem)──────▶ [getItem.subflow]      (Your ESQL / Mapping / DB)
     ├──(Operation: createItem)───▶ [createItem.subflow]   (Your ESQL / MQOutput)
     └──(Error Handler)───────────▶ [Catch / Failure / HTTP Timeout subflow]
     │
     ▼
  Automatic HTTP Reply sent back to caller
```

> [!WARNING]
> Never drag **`HTTPInput`** or **`HTTPReply`** inside an operation `.subflow`! The generated REST API wrapper flow already handles receiving and replying — wire your logic strictly between the subflow's **`Input`** and **`Output`** terminals (see [Subflows (.subflow)](#topic-138)).

---

## 3. Create, Implement, and Deploy a REST API Project

1. **Create Project:** In ACE Toolkit, click **New -> REST API**, enter `<RestApiName>`, set the API base path (for example `/orders/v1`), and choose **Create from scratch** or **Import existing OpenAPI 3.0 / Swagger 2.0 definition**.
2. **Define Operations in REST API Description:** Add Resources (e.g. `/items/{id}`), HTTP methods (`GET`, `POST`, `PUT`, `DELETE`), Path/Query parameters, and Request/Response **Models** (JSON schemas for graphical Mapping and Swagger UI).
3. **Generate Operation Subflows:** Next to an operation in the **REST API Description** editor, click **Create Subflow**. ACE creates `<OperationName>.subflow` wired to its router label automatically.
4. **Add Error Handler Subflows (Optional):** In the **Error Handling** section of **REST API Description**, generate subflows for **`Failure`**, **`Catch`**, and **`HTTP Timeout`** to inspect `InputExceptionList` and return structured JSON errors (see [Error Handling: THROW, Handlers & ExceptionList](#topic-240)).
5. **Package & Deploy:** Package the REST API Project into a `.bar` file with `ibmint package` or Toolkit and deploy via `mqsideploy` (see [BAR Packaging](#topic-188) and [Deploy BAR Applications](#topic-190)).
   - Default embedded HTTP endpoint: `http://<HostName>:7800<BasePath><ResourcePath>`
   - Swagger document URL: `http://<HostName>:7800<BasePath>/api-docs`

---

## 4. Read REST Parameters & Set Status Codes in ESQL

Inside an operation `.subflow`, switch the **Compute** node's **Compute mode** to **`LocalEnvironment And Message`** (see [Environment vs LocalEnvironment](#topic-237) and [Transport Headers](#topic-242)):

```esql
BROKER SCHEMA <SchemaName>

CREATE COMPUTE MODULE GetItem_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();

        -- Path/query parameters populated by the REST API router
        DECLARE itemId CHARACTER COALESCE(InputLocalEnvironment.REST.Input.Parameters.id, '');
        DECLARE fields CHARACTER COALESCE(InputLocalEnvironment.REST.Input.Parameters.fields, 'basic');

        -- HTTP response headers & status code (status default is 200)
        SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
        SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200;

        CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
        SET OutputRoot.JSON.Data.itemId = itemId;
        SET OutputRoot.JSON.Data.detail = fields;
        RETURN TRUE;
    END;
END MODULE;
```

<details data-type="output">
<summary>Sample Response for GET http://localhost:7800/orders/v1/items/42?fields=full</summary>

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"itemId":"42","detail":"full"}
```

</details>

---

## 5. Call External OpenAPI APIs (`RESTRequest` vs `RESTAsyncRequest`)

Drag **`RESTRequest`** (synchronous) or the **`RESTAsyncRequest` + `RESTAsyncResponse`** pair (non-blocking) from the **REST** Palette drawer when calling an external REST service described by OpenAPI/Swagger.

| Node Pair | Behavior | Context Passing & Properties |
| :--- | :--- | :--- |
| **`RESTRequest`** | Pauses the current thread until HTTP reply arrives | Exposes **`Out`** (`2xx`), **`Error`** (`4xx`/`5xx`), and **`Failure`** (DNS/TLS/timeout) terminals |
| **`RESTAsyncRequest` + `RESTAsyncResponse`** | Sends request and frees thread immediately; separate response flow wakes up later | Link both nodes with the same **Unique identifier**; pass correlation data via `REST.Request.UserContext` -> `REST.Response.UserContext` |

### Key `RESTRequest` Properties & Runtime Overrides

| Setting | Value / Syntax | Purpose |
| :--- | :--- | :--- |
| **Definitions file** | `<SpecName>.yaml` or `.json` | OpenAPI / Swagger file placed inside your App or Library |
| **Operation** | e.g. `getCustomerById` | Selected from parsed OpenAPI operations |
| **Base URL override** | `https://<ApiHostName>/<BasePath>` | Promote per environment via BAR override or RESTRequest Policy |
| **Security identity** | `mqsisetdbparms -n rest::<Id>` | Supplies API key / Bearer token / Basic auth without hardcoding secrets |

Override the base URL or OpenAPI parameters dynamically before `RESTRequest` (with **Compute mode = `LocalEnvironment And Message`**):

```esql
SET OutputLocalEnvironment.Destination.REST.Request.BaseURL = 'https://<ApiHostName>/<EnvBasePath>';
SET OutputLocalEnvironment.Destination.REST.Request.Parameters.id = '42';
```

> [!TIP]
> Like `HTTPRequest`, **`RESTRequest` overwrites the incoming payload** with the API response by default. Save original request fields in **`Environment.Variables`** beforehand or set **Result -> Result data location** on the node.

---

**Next:** [File Nodes: FileInput, FileOutput, and FileRead →](#topic-161)

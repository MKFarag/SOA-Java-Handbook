---
id: topic-159
slug: httpinput-and-httpreply-nodes
topicNumber: 156
title: "HTTP & REST Nodes: HTTPInput, HTTPReply, and HTTPRequest"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport & Integration Nodes (MQ, HTTP & File)'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 4 min read
shortDescription: "Expose HTTP/REST endpoints with HTTPInput and HTTPReply and call external REST APIs mid-flow with HTTPRequest."
object: "HTTP Nodes"
action: "Expose & Call REST APIs"
commandName: "HTTPInput, HTTPReply & HTTPRequest"
synonyms:
  - "httpinput node"
  - "httpreply node"
  - "rest endpoint ace"
  - "url suffix httpinput"
  - "port 7800"
  - "httprequest node ace"
  - "call rest api ace"
  - "error terminal 4xx 5xx"
  - "override web service url"
---
# HTTP & REST Nodes: HTTPInput, HTTPReply, and HTTPRequest
Use **`HTTPInput`** + **`HTTPReply`** to expose HTTP/REST endpoints from ACE, and **`HTTPRequest`** to call external REST APIs mid-flow.

![Palette HTTP drawer showing HTTPInput, HTTPReply, HTTPRequest, and HTTPHeader nodes](/images/ace/palette-http-drawer.png)

---

## 1. Expose a REST Endpoint (`HTTPInput` + `HTTPReply`)

```text
  [HTTPInput]  ──▶  [Mapping / Compute]  ──▶  [HTTPReply]
  (GET /POST)         (Build JSON reply)     (Sends HTTP 200)
```

Every path entering `HTTPInput` **must** reach an `HTTPReply` node, or the HTTP caller hangs until timeout.

![HTTPInput Basic properties showing Path suffix for URL](/images/ace/httpinput-node-properties.png)

| Tab | Property | Example Value | Meaning |
| :--- | :--- | :--- | :--- |
| **Basic** | **Path suffix for URL *** | `/orders/*` or `/v1/hello` | URL path after host & embedded listener port (default `7800`) |
| **Input Message Parsing** | **Message domain** | `JSON` or `BLOB` | Parses request body (also handles empty `GET` bodies cleanly) |
| **Advanced** | **Use HTTPS** | Unchecked (dev) / Checked (prod) | Toggles TLS listener |

### Example: Return HTTP 201 JSON from Compute

```esql
SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 201;
SET OutputRoot.JSON.Data.message = 'Order created';
```

<details data-type="output">
<summary>curl Response from http://localhost:7800/v1/hello</summary>

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":"Order created"}
```

</details>

> [!TIP]
> Wire `HTTPInput.Catch` (or a `TryCatch`) to set `ReplyStatusCode = 500` and send a clean JSON error through a second `HTTPReply` so callers never hang or see raw stack traces.

---

## 2. Call an External REST API (`HTTPRequest`)

**`HTTPRequest`** pauses the flow, executes an outbound `GET`, `POST`, `PUT`, or `DELETE` request, and places the response body into `InputRoot` for downstream nodes.

| Tab | Property | Example | Purpose |
| :--- | :--- | :--- | :--- |
| **Basic** | **Web service URL *** | `https://<ApiHostName>/<EndpointPath>` | Default target endpoint URL |
| **HTTP Settings** | **HTTP method** | `GET` / `POST` | Defaults to `POST` — switch explicitly for `GET` |
| **Response Message Parsing** | **Message domain** | `JSON` | Parser for API response payload |
| **Request** | **Request timeout (sec)** | `30` (default `120`) | Max wait before failure |

### Terminals on `HTTPRequest`

- **`Out`:** Target API returned HTTP `2xx` (`200`, `201`).
- **`Error`:** Target API returned HTTP `4xx` or `5xx` (`404`, `503`).
- **`Failure`:** Network failure (DNS error, connection refused, TLS certificate error).

### Dynamic URL & Method Override in ESQL

With **Compute mode = `LocalEnvironment And Message`** before `HTTPRequest`:

```esql
SET OutputLocalEnvironment.Destination.HTTP.RequestURL = 'https://<ApiHostName>/<ResourcePath>/' || orderId;
SET OutputLocalEnvironment.Destination.HTTP.RequestLine.Method = 'GET';
```

> [!TIP]
> `HTTPRequest` overwrites the flow payload with the API response by default. Save original request fields in **`Environment.Variables`** first, or configure **Result -> Result data location**.

---

**Next:** [ACE REST API Projects (OpenAPI/Swagger), Subflows, and RESTRequest Nodes →](#topic-254)

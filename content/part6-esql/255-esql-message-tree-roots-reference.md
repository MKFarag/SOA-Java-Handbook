---
id: topic-255
slug: esql-message-tree-roots-reference
topicNumber: 255
title: "ESQL Root Trees & Path Reference (Input, Output, Environment, LocalEnvironment)"
part: 'Part 6: ESQL'
sectionNumber: 44
sectionTitle: 'Message Tree Roots'
sectionDescription: "Master path lookup tables for every ESQL message tree root — InputRoot, OutputRoot, InputBody, Root, Environment, LocalEnvironment, and ExceptionList — showing what each path reads/writes and where it comes from."
versionBadge: 'ESQL'
difficulty: Beginner
readingTime: 6 min read
shortDescription: "Complete lookup tables for every ESQL root path — InputRoot, OutputRoot, InputBody, Root, Environment, InputLocalEnvironment, OutputLocalEnvironment, and ExceptionList — showing what each reads/writes and from where."
object: "Message Tree Roots"
action: "Lookup Root Paths"
commandName: "InputRoot OutputRoot Environment LocalEnvironment ExceptionList"
synonyms:
  - "esql root paths reference"
  - "outputroot.json.data"
  - "inputroot.json.data"
  - "inputlocalenvironment paths"
  - "outputlocalenvironment paths"
  - "environment.variables"
  - "inputexceptionlist paths"
  - "inputbody vs inputroot"
  - "correlation names esql"
---

# ESQL Root Trees & Path Reference (`Input`, `Output`, `Environment`, `LocalEnvironment`)

Every ESQL statement starts from a **Root Correlation Name** — the entry point into one of ACE's four logical message trees (`Root`, `Environment`, `LocalEnvironment`, `ExceptionList`). Use these lookup tables to see **what each path reads or writes**, **which node creates or consumes it**, and **where it lives**.

---

## Logical Message Assembly Map

```text
Message Assembly entering a Compute Node
 ├─ InputRoot / OutputRoot        -- Headers + Parsed Body (JSON, XMLNSC, DFDL, BLOB)
 │   ├─ Properties                -- ContentType, CCSID, Encoding, ReplyIdentifier
 │   ├─ MQMD / MQRFH2 / HTTP...   -- Transport headers (MUST sit above the body)
 │   └─ JSON | XMLNSC | DFDL      -- Payload domain (JSON puts fields under .Data)
 ├─ Environment                   -- Shared read/write scratchpad (entire flow run)
 ├─ InputLocalEnvironment         -- Incoming query params, REST params, File info
 ├─ OutputLocalEnvironment        -- Dynamic URLs, HTTP status, target MQ queues
 └─ InputExceptionList / Output*  -- Nested BIP error chain on Catch / Failure paths
```

---

## Master Overview — All ESQL Root Correlation Names

| Root Name | Access | Node Type | What It Holds | Where It Comes From / Goes To |
| :--- | :--- | :--- | :--- | :--- |
| **`InputRoot`** | Read-only | `Compute` | Incoming `Properties`, transport headers, and parsed body | Built by the upstream input node or parser and passed into `Compute` |
| **`OutputRoot`** | Read / Write | `Compute` | Outgoing `Properties`, headers, and newly built body | Built by your ESQL and serialized by the downstream output/reply node |
| **`InputBody`** | Read-only | `Compute` | Shortcut pointing straight to the last child of `InputRoot` (the body domain) | Derived automatically from `InputRoot` (same as `InputRoot.<Domain>`) |
| **`InputProperties`** | Read-only | `Compute` | Shortcut pointing directly to `InputRoot.Properties` | Populated by the input parser and `MQInput`/`HTTPInput` nodes |
| **`Root`** | Read / Write* | `Filter`, `Database` | The single message tree (`Properties`, headers, and body) | Passed directly through `Filter`/`Database` (*do not rebuild body in `Filter`*) |
| **`Body`** | Read-only | `Filter`, `Database` | Shortcut to the last child of `Root` (the body domain) | Derived automatically from `Root` in `Filter` and `Database` nodes |
| **`Properties`** | Read / Write* | `Filter`, `Database` | Shortcut directly to `Root.Properties` | Populated by the upstream input node or parser |
| **`Environment`** | Read / Write | All ESQL nodes | Flow-wide mutable scratchpad (conventionally `Environment.Variables`) | Created empty per message; shared across every node and `Catch` path in the flow |
| **`InputLocalEnvironment`** | Read-only | `Compute` | Incoming HTTP/REST parameters, file metadata, and `WrittenDestination` | Populated by `HTTPInput`, REST APIs, `FileInput`, `MQGet`, or prior output nodes |
| **`OutputLocalEnvironment`** | Read / Write | `Compute` | Dynamic destination overrides, HTTP status codes, and routing labels | Read by downstream `HTTPReply`, `HTTPRequest`, `MQOutput`, `FileOutput`, `RouteToLabel` |
| **`LocalEnvironment`** | Read / Write | `Filter`, `Database` | Single local-environment tree for non-transforming nodes | Populated by upstream nodes; read by downstream nodes |
| **`InputExceptionList`** | Read-only | `Compute` | Nested chain of `RecoverableException`, `ParserException`, and `UserException` entries | Populated by ACE whenever an exception routes to a `Catch` or `Failure` terminal |
| **`OutputExceptionList`** | Read / Write | `Compute` | Outgoing exception tree (rarely constructed manually) | Forwarded only when **Compute mode** includes `Exception` |
| **`ExceptionList`** | Read-only | `Filter`, `Database` | Nested exception chain inside `Filter`/`Database` nodes on an error path | Populated by ACE when an error occurs upstream |

---

## Table 1: `InputRoot` & `InputBody` — Reading Incoming Messages (Read-Only)

| ESQL Path | What It Reads | Where It Comes From (Node / Parser) |
| :--- | :--- | :--- |
| **`InputRoot.Properties.ContentType`** | MIME type string (for example `'application/json'`) | Set by `HTTPInput` `Content-Type`, `MQRFH2` metadata, or node parser settings |
| **`InputRoot.Properties.CodedCharSetId`** | Numeric CCSID code page (for example `1208` for UTF-8) | Set by `MQMD.CodedCharSetId`, HTTP `charset`, or input node defaults |
| **`InputRoot.Properties.Encoding`** | Binary number encoding integer (for example `546`) | Set by `MQMD.Encoding` or ACE host platform defaults |
| **`InputRoot.Properties.ReplyIdentifier`** | Opaque `BLOB` correlation token for async HTTP replies | Generated by `HTTPInput` / `SOAPInput` for the matching `HTTPReply` |
| **`InputProperties.*`** | Shorthand alias for `InputRoot.Properties.*` | Same `Properties` folder created by the input node |
| **`InputRoot.JSON.Data.<field>`** | Scalar JSON property (`STRING`, `INTEGER`, `DECIMAL`, `BOOLEAN`) | Parsed by the `JSON` domain from an HTTP, REST, MQ, or File JSON payload |
| **`InputRoot.JSON.Data.<arr>.Item[i]`** | 1-based element `i` inside a named JSON array (`[1]` = first, `[<]` = last) | Parsed by the `JSON` domain whenever a JSON object contains an array |
| **`InputRoot.JSON.Data.Item[i]`** | 1-based element `i` when the entire JSON root is a top-level `[...]` array | Parsed by the `JSON` domain for root-level JSON arrays |
| **`InputRoot.XMLNSC.<Root>.<Child>`** | Text value of an XML child element | Parsed by the `XMLNSC` domain from an XML payload |
| **`InputRoot.XMLNSC.<Root>.(XMLNSC.Attribute)<attr>`** | Value of an XML attribute on `<Root attr="...">` | Parsed by `XMLNSC` with the `(XMLNSC.Attribute)` field type |
| **`InputRoot.XMLNSC.ns:<Tag>`** | Element belonging to a declared XML namespace (`DECLARE ns NAMESPACE ...`) | Parsed by `XMLNSC` from namespace-qualified XML (`xmlns:...`) |
| **`InputRoot.DFDL.<Msg>.<Field>`** | Field parsed from fixed-width, CSV, ISO 8583, or binary text | Parsed by a `DFDL` schema set on the input node or `ResetContentDescriptor` |
| **`InputRoot.BLOB.BLOB`** | Raw unparsed byte stream (`BLOB`) | Created by the default `BLOB` domain when no structured parser is selected |
| **`InputRoot.SOAP.Body.*` / `Header.*`** | SOAP envelope `<Body>` payload and `<Header>` blocks | Parsed by the `SOAP` domain from `SOAPInput` or `SOAPRequest` |
| **`InputRoot.MQMD.MsgId`** / **`CorrelId`** | 24-byte `BLOB` message ID and correlation ID | Read from the IBM MQ Message Descriptor by `MQInput` or `MQGet` |
| **`InputRoot.MQMD.ReplyToQ`** / **`ReplyToQMgr`** | Destination reply queue and queue manager names | Read from `MQMD` sent by the requesting MQ application |
| **`InputRoot.MQMD.Format`** / **`Expiry`** | 8-char format (`'MQSTR   '`, `'MQHRF2  '`) and expiry in tenths of a second | Read from `MQMD` by `MQInput` or `MQGet` |
| **`InputRoot.MQRFH2.usr.<prop>`** | Custom JMS/MQ user header property (`SourceApp`, `TraceId`, etc.) | Read from the `MQRFH2` `<usr>` folder on an incoming MQ message |
| **`InputRoot.HTTPInputHeader."<Header>"`** | Incoming HTTP request header (`"Authorization"`, `"Content-Type"`) | Populated by `HTTPInput` from the client's HTTP request headers |
| **`InputRoot.HTTPResponseHeader."<Header>"`** | HTTP response header returned by an external API call | Populated by `HTTPRequest` / `RESTRequest` after calling a backend |
| **`InputBody.*[1]`** | First element inside the body regardless of domain (`Order` or `Data`) | Domain-neutral shortcut pointing to `InputRoot.<Domain>.*[1]` |

---

## Table 2: `OutputRoot` — Building Outgoing Messages (Read / Write)

| ESQL Path | What It Writes / Controls | Where It Goes (Downstream Node / Output) |
| :--- | :--- | :--- |
| **`OutputRoot.Properties.*`** | Sets `ContentType`, `CodedCharSetId`, `Encoding`, or copies `InputRoot.Properties` | Serialized by any output node (`HTTPReply`, `MQOutput`, `FileOutput`) |
| **`OutputRoot.MQMD.*`** | Sets `CorrelId`, `MsgId`, `ReplyToQ`, `Format`, `Expiry`, `Persistence` | Written into the IBM MQ message descriptor by `MQOutput` or `MQReply` |
| **`OutputRoot.MQRFH2.usr.<prop>`** | Adds custom user metadata properties above the MQ payload body | Serialized into `MQRFH2` `<usr>` folder by `MQOutput` (`Format = 'MQHRF2  '`) |
| **`OutputRoot.HTTPResponseHeader."<Header>"`** | Sets outgoing HTTP reply headers (for example `"Content-Type"`, `"X-Trace-Id"`) | Sent back to the HTTP caller by `HTTPReply` |
| **`OutputRoot.HTTPRequestHeader."<Header>"`** | Sets outbound HTTP request headers (for example `"Authorization"`) | Sent to the target REST/HTTP endpoint by `HTTPRequest` |
| **`OutputRoot.JSON.Data.<field>`** | Creates/sets a JSON object key and value under the `JSON` domain | Serialized into JSON text by `HTTPReply`, `MQOutput`, `HTTPRequest`, `FileOutput` |
| **`OutputRoot.JSON.Data.<arr>.Item[i]`** | Writes item `i` of a JSON array (pair with `IDENTITY (JSON.Array)<arr>`) | Serialized as a JSON `[...]` array in the outgoing message |
| **`OutputRoot.XMLNSC.<Root>.<Child>`** | Creates an XML root tag and child elements under `XMLNSC` | Serialized as XML text by any downstream output or request node |
| **`OutputRoot.XMLNSC.<Root>.(XMLNSC.Attribute)<attr>`** | Writes `<Root attr="...">` as an XML attribute rather than a child element | Serialized inside the parent opening tag by the `XMLNSC` parser |
| **`OutputRoot.DFDL.<Msg>.<Field>`** | Writes a field value matching a DFDL message schema | Serialized to CSV, fixed-width, or binary wire bytes by the `DFDL` serializer |
| **`OutputRoot.BLOB.BLOB`** | Writes raw `BLOB` bytes directly as the message body | Transmitted byte-for-byte without reformatting by output nodes |

---

## Table 3: `Environment` — Flow-Wide Shared Scratchpad (Read & Write)

| ESQL Path | What It Reads / Stores | Where It Comes From & Lifetime |
| :--- | :--- | :--- |
| **`Environment.Variables.<key>`** | Custom scalar values (`traceId`, `custId`, flags, counters) | Created by your ESQL; persists across every downstream node and `Catch` path |
| **`Environment.Variables.<list>[]`** | Result row list returned by SQL `PASSTHRU(...)` or `SELECT` | Populated by your Compute/Database node; readable anywhere later in the flow |
| **`Environment.Variables.<Subtree>`** | Saved copy of original request fields before `HTTPRequest` or `MQGet` runs | Written by your ESQL so request data survives nodes that overwrite `OutputRoot` |

> [!NOTE]
> Built-in ACE nodes (`HTTPRequest`, `HTTPReply`, `MQOutput`, `FileOutput`) **never read `Environment` for routing or status codes** — they read `OutputLocalEnvironment`. Also never store raw passwords, PINs, or unmasked card PANs in `Environment`, because it travels through the entire flow and can appear in trace or error dumps.

---

## Table 4: `InputLocalEnvironment` — Reading Transport, HTTP, REST, File & MQ Context (Read-Only)

| ESQL Path | What It Reads | Where It Comes From (Source Node) |
| :--- | :--- | :--- |
| **`InputLocalEnvironment.HTTP.Input.QueryString.<param>`** | URL query parameter value (for `?id=1001`) | Populated by `HTTPInput` from the request URL |
| **`InputLocalEnvironment.HTTP.Input.Path.Segment[i]`** | 1-based URL path segment after the base path | Populated by `HTTPInput` from the request URI |
| **`InputLocalEnvironment.HTTP.Input.RequestLine.Method`** | HTTP verb (`'GET'`, `'POST'`, `'PUT'`) | Populated by `HTTPInput` |
| **`InputLocalEnvironment.HTTP.Input.RequestLine.RequestURI`** | Full incoming HTTP path + query string | Populated by `HTTPInput` |
| **`InputLocalEnvironment.REST.Input.Parameters.<param>`** | OpenAPI/Swagger path, query, or header parameter | Populated automatically by an ACE **REST API** operation subflow |
| **`InputLocalEnvironment.REST.Input.Operation`** | Matched OpenAPI operation name (for example `'getCustomer'`) | Populated by the ACE **REST API** router |
| **`InputLocalEnvironment.REST.Input.Method`** / **`.URI`** | HTTP method and matched request URI for the REST call | Populated by the ACE **REST API** router |
| **`InputLocalEnvironment.File.Name`** / **`.Directory`** | Input filename and source directory path | Populated by `FileInput` or `FileRead` when reading a file |
| **`InputLocalEnvironment.File.TimeStamp`** / **`.Record`** | File timestamp and current 1-based record number | Populated by `FileInput` / `FileRead` (when record detection is enabled) |
| **`InputLocalEnvironment.MQ.GET.QueueName`** | Queue name read by an `MQGet` node | Populated by `MQGet` |
| **`InputLocalEnvironment.Destination.HTTP.RequestIdentifier`** | Internal HTTP correlation token for matching `HTTPInput` to `HTTPReply` | Created by `HTTPInput` (also mirrored in `Properties.ReplyIdentifier`) |
| **`InputLocalEnvironment.WrittenDestination.MQ.DestinationData.queueName`** | Actual queue name written by an upstream `MQOutput` | Populated by `MQOutput` after putting a message |
| **`InputLocalEnvironment.WrittenDestination.MQ.DestinationData.msgId`** | Generated 24-byte MQ `MsgId` of the written message | Populated by `MQOutput` after putting a message |
| **`InputLocalEnvironment.WrittenDestination.File.Name`** / **`.Directory`** | Final filename and directory written to disk | Populated by `FileOutput` after writing the file |

---

## Table 5: `OutputLocalEnvironment` — Steering Downstream ACE Nodes (Read / Write)

> [!IMPORTANT]
> **Check `Compute mode` first!** By default, a Compute node's **Compute mode** is `Message`, which **silently discards** every change to `OutputLocalEnvironment`. Always set **Compute mode** to **`LocalEnvironment And Message`** (or **`LocalEnvironment`**) whenever writing any path below!

| ESQL Path | What It Controls | Which Downstream Node Reads It |
| :--- | :--- | :--- |
| **`OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode`** | HTTP status code sent to client (`200`, `201`, `400`, `404`, `500`) | **`HTTPReply`** |
| **`OutputLocalEnvironment.Destination.HTTP.RequestURL`** | Overrides the full target URL dynamically | **`HTTPRequest`** |
| **`OutputLocalEnvironment.Destination.HTTP.RequestLine.Method`** | Overrides the outbound HTTP verb (`'GET'`, `'POST'`, `'DELETE'`) | **`HTTPRequest`** |
| **`OutputLocalEnvironment.Destination.HTTP.QueryString.<param>`** | Appends dynamic `?param=value` query parameters | **`HTTPRequest`** |
| **`OutputLocalEnvironment.Destination.HTTP.Timeout`** | Overrides request timeout in seconds | **`HTTPRequest`** |
| **`OutputLocalEnvironment.Destination.REST.Request.BaseURL`** | Overrides the OpenAPI server base URL at runtime | **`RESTRequest`** / **`RESTAsyncRequest`** |
| **`OutputLocalEnvironment.Destination.REST.Request.Parameters.<param>`** | Passes OpenAPI path, query, or header parameters dynamically | **`RESTRequest`** / **`RESTAsyncRequest`** |
| **`OutputLocalEnvironment.Destination.MQ.DestinationData[1].queueName`** | Dynamic target MQ queue name (requires Destination mode = `Destination List`) | **`MQOutput`** |
| **`OutputLocalEnvironment.Destination.MQ.DestinationData[1].queueManagerName`** | Dynamic target Queue Manager name | **`MQOutput`** |
| **`OutputLocalEnvironment.Destination.File.Name`** / **`.Directory`** | Dynamic output filename and target directory path | **`FileOutput`** |
| **`OutputLocalEnvironment.Destination.RouterList.DestinationData[1].labelName`** | Target `Label` node name for dynamic routing | **`RouteToLabel`** |
| **`OutputLocalEnvironment.Destination.Email.To`** / **`.Subject`** | Dynamic recipient address and email subject line | **`EmailOutput`** |
| **`OutputLocalEnvironment.Destination.SOAP.Request.Transport.HTTP.WebServiceURL`** | Dynamic SOAP endpoint URL override | **`SOAPRequest`** / **`SOAPAsyncRequest`** |

---

## Table 6: `InputExceptionList` & `OutputExceptionList` — Error Details

| ESQL Path | What It Reads / Holds | Where It Comes From |
| :--- | :--- | :--- |
| **`InputExceptionList.*[1]`** | Outermost exception wrapper (`RecoverableException`, `ParserException`, `UserException`) | Created by ACE when an exception flows to a `Catch` or `Failure` terminal |
| **`e.Number`** | Numeric BIP error code (for example `2951`, `5025`) on cursor `e` | Each exception entry inside `InputExceptionList` as you walk with `MOVE e LASTCHILD` |
| **`e.Text`** | Main human-readable error message text on cursor `e` | Each exception entry inside `InputExceptionList` |
| **`e.Label`** / **`e.Type`** | Node label that raised the error and exception category name | Populated by ACE on the failing flow node entry |
| **`e.Insert[1].Text`** | First dynamic value from `THROW ... VALUES(...)` or BIP message parameters | Populated by `THROW USER EXCEPTION` or ACE runtime exceptions |
| **`OutputExceptionList`** | Outgoing exception tree passed downstream (only if Compute mode includes `Exception`) | Written rarely; typically read from `InputExceptionList` in Catch flows instead |

---

## Table 7: `Compute` vs `Filter` & `Database` Root Names

| Logical Tree | `Compute` Node (`Input`) | `Compute` Node (`Output`) | `Filter` & `Database` Nodes |
| :--- | :--- | :--- | :--- |
| **Message Tree** | `InputRoot` (read-only) | `OutputRoot` (read/write) | `Root` |
| **Body Shortcut** | `InputBody` (read-only) | *(use `OutputRoot.<Domain>`)* | `Body` |
| **Properties Shortcut** | `InputProperties` (read-only) | `OutputRoot.Properties` | `Properties` |
| **Shared Scratchpad** | `Environment` (read/write) | `Environment` (read/write) | `Environment` (read/write) |
| **Local Environment** | `InputLocalEnvironment` (read-only) | `OutputLocalEnvironment` (read/write) | `LocalEnvironment` |
| **Exception Chain** | `InputExceptionList` (read-only) | `OutputExceptionList` (read/write) | `ExceptionList` |

---

## Quick All-In-One Example (All 4 Trees Together)

Set the Compute node's **Compute mode** to **`LocalEnvironment And Message`**:

```esql
BROKER SCHEMA <SchemaName>

CREATE COMPUTE MODULE <ComputeModuleName>
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();
        CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');

        -- 1. Read from InputLocalEnvironment, InputRoot headers, and JSON body
        DECLARE id   CHARACTER COALESCE(InputLocalEnvironment.HTTP.Input.QueryString.id, '0');
        DECLARE auth CHARACTER COALESCE(InputRoot.HTTPInputHeader."Authorization", '');
        DECLARE amt  DECIMAL   CAST(COALESCE(InputRoot.JSON.Data.amount, 0) AS DECIMAL DEFAULT 0);

        -- 2. Save flow-wide state in Environment
        SET Environment.Variables.customerId = id;

        -- 3. Steer downstream HTTP/Reply nodes via OutputLocalEnvironment
        SET OutputLocalEnvironment.Destination.HTTP.RequestURL =
            'https://<ApiHostName>/<ResourcePath>/' || id;
        SET OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200;

        -- 4. Build outgoing payload in OutputRoot
        SET OutputRoot.HTTPResponseHeader."Content-Type" = 'application/json';
        SET OutputRoot.JSON.Data.customerId = Environment.Variables.customerId;
        SET OutputRoot.JSON.Data.amount     = amt;
        SET OutputRoot.JSON.Data.authorized = (auth <> '');

        RETURN TRUE;
    END;
END MODULE;
```

<details data-type="output">
<summary>Expected Output Assembly (Query ?id=1001)</summary>

```text
Environment.Variables.customerId                        = "1001"
OutputLocalEnvironment.Destination.HTTP.RequestURL      = "https://<ApiHostName>/<ResourcePath>/1001"
OutputLocalEnvironment.Destination.HTTP.ReplyStatusCode = 200
OutputRoot.HTTPResponseHeader."Content-Type"            = "application/json"
OutputRoot.JSON.Data                                    = {"customerId":"1001","amount":250,"authorized":true}
```

</details>

### Line-by-Line Breakdown

- **`InputLocalEnvironment.HTTP.Input.QueryString.id`**: Reads `?id=1001` populated by `HTTPInput`.
- **`InputRoot.HTTPInputHeader."Authorization"`**: Reads the incoming HTTP header (double quotes protect identifiers; single quotes are strings).
- **`InputRoot.JSON.Data.amount`**: Reads `amount` from the incoming JSON body (`InputBody.*[1].amount` when domain-agnostic).
- **`Environment.Variables.customerId`**: Saves `id` in the flow-wide scratchpad so nodes after `HTTPRequest` can still read it.
- **`OutputLocalEnvironment.Destination.HTTP.*`**: Steers downstream `HTTPRequest` (`RequestURL`) and `HTTPReply` (`ReplyStatusCode = 200`) — requires **Compute mode = `LocalEnvironment And Message`**.
- **`OutputRoot.HTTPResponseHeader` + `OutputRoot.JSON.Data`**: Writes headers first and payload fields afterward so ACE serializes headers above the body.

> [!WARNING]
> **Three Golden Root Rules:**
> 1. **Never write to `Input*` trees** (`InputRoot`, `InputLocalEnvironment`, `InputExceptionList`) — doing so throws **`BIP2521E`** (*Cannot alter read-only tree*).
> 2. **Check `Compute mode`** whenever writing `OutputLocalEnvironment` — default `Message` drops it silently.
> 3. **Keep headers above the body in `OutputRoot`** — set `Properties`, `MQMD`, `MQRFH2`, and `HTTP*Header` before creating `JSON`/`XMLNSC`.

---

**Next:** [Introduction: Compute, Filter & Database Nodes →](#topic-220)

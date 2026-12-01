---
id: topic-261
slug: soap-web-services-wsdl-nodes
topicNumber: 261
title: "SOAP Web Services: SOAPInput, SOAPReply, SOAPRequest & WSDL"
part: 'Part 5: ACE & MQ'
sectionNumber: 5
sectionTitle: 'Transport, API, File & Callable Nodes'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Expose WSDL-backed SOAP services with SOAPInput and SOAPReply, consume external SOAP endpoints with SOAPRequest, read SOAP.Body in ESQL, and return SOAP Faults."
object: "SOAP Web Service Nodes"
action: "Expose & Call SOAP WSDLs"
commandName: "SOAPInput, SOAPReply & SOAPRequest"
synonyms:
  - "soapinput"
  - "soapreply"
  - "soaprequest"
  - "soapasyncrequest"
  - "wsdl ace"
  - "soap fault esql"
  - "inputroot.soap.body"
  - "webserviceurl override"
  - "gateway mode soapinput"
---
# SOAP Web Services: `SOAPInput`, `SOAPReply`, `SOAPRequest` & WSDL

ACE natively parses and validates **SOAP 1.1 / 1.2** envelopes using the **`SOAP`** message domain. You can either bind nodes to a **WSDL contract** (recommended for typed validation & Swagger/Mapping) or run **`SOAPInput`** in **Gateway mode** for pass-through routing.

---

## 1. Core SOAP Nodes & Flow Topology

| Node | Role | Key Properties |
| :--- | :--- | :--- |
| **`SOAPInput`** | Receives SOAP HTTP/JMS requests | **WSDL file name**, **Operation mode** (`Specific WSDL` vs `Gateway`), **URL selector / Path suffix** |
| **`SOAPReply`** | Sends SOAP response or SOAP Fault back to caller | Pairs automatically with `SOAPInput` using `Properties.ReplyIdentifier` |
| **`SOAPRequest`** | Synchronous outbound SOAP call mid-flow | **WSDL file name**, **Selected port**, **Web service URL**, **Request timeout** |
| **`SOAPAsyncRequest`** + **`SOAPAsyncResponse`** | Non-blocking outbound SOAP call (WS-Addressing or HTTP async) | **Unique identifier** linking request and response nodes |
| **`SOAPExtract`** / **`SOAPEnvelope`** | Strip or re-wrap the SOAP envelope when routing payload XML | Used when forwarding pure body XML to MQ or backend XML services |

```text
  Provider Flow:
  [SOAPInput (WSDL)] ──▶ [Compute / Mapping] ──▶ [SOAPReply]

  Consumer Flow:
  [HTTPInput / MQInput] ──▶ [Compute: build SOAP.Body] ──▶ [SOAPRequest] ──▶ [Compute: read Body]
```

---

## 2. Import a WSDL & Read/Write `SOAP.Body` in ESQL

1. Copy your `.wsdl` + `.xsd` files into an Application or Shared Library (or drag the `.wsdl` onto the flow canvas and select **`SOAPInput`** or **`SOAPRequest`**).
2. Inside ESQL, remember that **`SOAP.Body`** holds the namespace-qualified operation wrapper element:

```esql
BROKER SCHEMA com.acme.soap

DECLARE soapenv NAMESPACE 'http://schemas.xmlsoap.org/soap/envelope/';
DECLARE ord     NAMESPACE 'http://acme.com/orders/v1';

CREATE COMPUTE MODULE OrderSoap_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();

        -- Read request field under SOAP.Body
        DECLARE orderId CHARACTER InputRoot.SOAP.Body.ord:GetOrderRequest.ord:orderId;

        -- Optional: read a custom SOAP Header element
        DECLARE traceId CHARACTER COALESCE(InputRoot.SOAP.Header.ord:AuthHeader.ord:traceId, 'N/A');

        -- Build SOAP response
        CREATE LASTCHILD OF OutputRoot DOMAIN('SOAP');
        SET OutputRoot.SOAP.Context.Namespace.(SOAP.NamespaceDecl)xmlns:ord = ord;
        SET OutputRoot.SOAP.Body.ord:GetOrderResponse.ord:orderId = orderId;
        SET OutputRoot.SOAP.Body.ord:GetOrderResponse.ord:status  = 'CONFIRMED';
        SET OutputRoot.SOAP.Body.ord:GetOrderResponse.ord:traceId = traceId;
        RETURN TRUE;
    END;
END MODULE;
```

---

## 3. Dynamic Endpoint Override & Returning a SOAP Fault

### Override `SOAPRequest` URL at Runtime (`Compute mode = LocalEnvironment And Message`)

```esql
SET OutputLocalEnvironment.Destination.SOAP.Request.Transport.HTTP.WebServiceURL =
    'https://uat-erp.internal.local:8443/services/OrderService';
SET OutputLocalEnvironment.Destination.SOAP.Request.Operation = 'GetOrder';
```

### Return a Valid SOAP 1.1 Fault from `SOAPReply`

```esql
CREATE LASTCHILD OF OutputRoot DOMAIN('SOAP');
SET OutputRoot.SOAP.Context.Namespace.(SOAP.NamespaceDecl)xmlns:soapenv = 'http://schemas.xmlsoap.org/soap/envelope/';
SET OutputRoot.SOAP.Body.soapenv:Fault.faultcode   = 'soapenv:Client';
SET OutputRoot.SOAP.Body.soapenv:Fault.faultstring = 'Invalid orderId supplied';
SET OutputRoot.SOAP.Body.soapenv:Fault.detail.errorCode = 'ORD-400';
```

> [!WARNING]
> **Validate WSDL Port & SOAP Version:** Mixing SOAP 1.1 (`text/xml` + `SOAPAction` header) with a SOAP 1.2 endpoint (`application/soap+xml`) causes immediate `415 Unsupported Media Type` or envelope parse errors. Always verify the **Binding / Port** selected in the WSDL importer matches the target server!

---

**See also:** [HTTP & REST Nodes](#topic-159) · [Message Domains and Parsers](#topic-144) · [XMLNSC Namespaces](#topic-224)

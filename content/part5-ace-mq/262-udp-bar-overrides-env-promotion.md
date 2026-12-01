---
id: topic-262
slug: udp-bar-overrides-env-promotion
topicNumber: 262
title: "User-Defined Properties (UDPs), BAR Overrides & Environment Promotion (DEV -> UAT -> PROD)"
part: 'Part 5: ACE & MQ'
sectionNumber: 8
sectionTitle: 'BAR Packaging, Deployment & Runtime Control'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Declare User-Defined Properties (UDPs) in flows, access EXTERNAL variables in ESQL, and promote one BAR file across DEV, UAT, and PROD using mqsiapplybaroverride and ibmint."
object: "UDP & BAR Promotion"
action: "Parameterize & Override Per Environment"
commandName: "DECLARE EXTERNAL, mqsiapplybaroverride & ibmint apply overrides"
synonyms:
  - "user defined properties"
  - "udp ace"
  - "declare external esql"
  - "bar override properties file"
  - "mqsiapplybaroverride"
  - "ibmint apply overrides"
  - "promote bar dev uat prod"
  - "environment configuration ace"
---
# User-Defined Properties (UDPs), BAR Overrides & Environment Promotion

Never hardcode environment-specific URLs, timeouts, feature flags, or queue names inside ESQL or node fields. Build **one immutable `.bar` file** and swap configuration per environment (`DEV` -> `UAT` -> `PROD`) using **User-Defined Properties (UDPs)**, **BAR overrides**, and **Policy Projects**.

---

## 1. UDP vs. Policy Project vs. `server.conf.yaml`

| Need | Best Mechanism | Change Requires Redeploy? |
| :--- | :--- | :--- |
| **Custom flow parameters** (API URLs, retry counts, feature flags, schema prefix) | **User-Defined Properties (`UDP` / `DECLARE ... EXTERNAL`)** | No when updated via Web UI / REST API; or apply at deploy time via `.properties` override |
| **Built-in node transport endpoints** (`MQEndpoint`, `JDBCProviders`, `SecurityProfiles`) | **Policy Project** (see [Policy Projects](#topic-139)) | Deploy updated Policy Project without touching the Application `.bar` |
| **Server-wide runtime settings** (HTTP/HTTPS ports, JVM heap, Vault key, Activity Logs) | **`server.conf.yaml`** (see [Independent Servers](#topic-186)) | Restart Integration Server |

---

## 2. Declare & Read a UDP in ACE Toolkit + ESQL

1. Open your `.msgflow`, click the **User Defined Properties** tab at the bottom of the Flow Editor, and add a property (for example **`TargetApiUrl`**, Type = **`String`**, Default = `'http://localhost:8080/api'`).
2. In your ESQL module (or `JavaCompute` via `getUserDefinedAttribute("TargetApiUrl")`), declare a module-level **`EXTERNAL`** variable with the **exact same name**:

```esql
BROKER SCHEMA com.acme.orders

-- Value comes from Flow UDP (or BAR override / REST API override); 'http://...' is fallback default
DECLARE TargetApiUrl EXTERNAL CHARACTER 'http://localhost:8080/api';
DECLARE MaxRetries   EXTERNAL INTEGER   3;
DECLARE EnableAudit  EXTERNAL BOOLEAN   TRUE;

CREATE COMPUTE MODULE OrderCall_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyEntireMessage();

        -- Override HTTPRequest target URL dynamically from the UDP
        SET OutputLocalEnvironment.Destination.HTTP.RequestURL = TargetApiUrl;

        IF EnableAudit THEN
            SET Environment.Variables.maxRetries = MaxRetries;
        END IF;
        RETURN TRUE;
    END;
END MODULE;
```

> [!IMPORTANT]
> **Exact Name Match:** An ESQL `EXTERNAL` variable must match the flow's UDP name (or be promoted to the parent flow/subflow with the same promoted name). Always give `EXTERNAL` declarations a safe default value so unit tests never get `NULL`.

---

## 3. Apply Per-Environment Overrides in CI/CD

### Step 1: Inspect Available Overridable Keys inside a BAR
```bash
mqsireadbar -b OrderApp.bar -r
```

### Step 2: Create Environment `.properties` Files (`uat.properties`, `prod.properties`)
```properties
# prod.properties
OrderMainFlow#TargetApiUrl=https://api.prod.acme.com/v2/orders
OrderMainFlow#MaxRetries=5
OrderMainFlow#MQInput.queueName=PROD.ORDERS.IN
OrderMainFlow#Additional instances=4
```

### Step 3: Apply Overrides Before Deploying
```bash
# Classic BAR override command (creates updated BAR or updates in-place)
mqsiapplybaroverride -b OrderApp.bar -p prod.properties -o OrderApp-PROD.bar -r

# ACE 12 ibmint equivalent
ibmint apply overrides prod.properties --input-bar-file OrderApp.bar --output-bar-file OrderApp-PROD.bar

# Deploy the environment-ready BAR
mqsideploy MyNode -e ProdServer -a OrderApp-PROD.bar
```

### Bonus: Change a UDP Live via ACE REST Admin API (No Redeploy)
```bash
curl -X PATCH http://localhost:4414/apiv2/servers/ProdServer/applications/OrderApp/messageflows/OrderMainFlow \
  -H "Content-Type: application/json" \
  -d '{"userDefinedProperties":{"MaxRetries":8}}'
```

---

**See also:** [BAR Packaging & `ibmint package`](#topic-188) · [Policy Projects & Packaging Rules](#topic-139) · [Variables (`DECLARE`, `SHARED`, `EXTERNAL`)](#topic-223)

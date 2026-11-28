---
id: topic-218
slug: sql-server-credentials-mqsicvp-test
topicNumber: 213
title: "Configure Database Credentials, Verify with mqsicvp, and Query SQL Server"
part: 'Part 5: ACE & MQ'
sectionNumber: 11
sectionTitle: 'Database Connectivity (SQL Server, ODBC & JDBC)'
versionBadge: 'ACE 12.0'
difficulty: Beginner
readingTime: 3 min read
shortDescription: "Bind SQL Server login credentials with mqsisetdbparms, test live with mqsicvp, query SQL Server from ESQL, or configure JDBCProviders."
object: "Database Credentials & Verification"
action: "Bind, Test & Query"
commandName: "mqsisetdbparms & mqsicvp"
synonyms:
  - "mqsicvp sql server"
  - "mqsisetdbparms odbc"
  - "jdbcproviders sql server"
  - "test odbc ace"
  - "sql server compute node"
---

# Configure Database Credentials, Verify with mqsicvp, and Query SQL Server

Once your Windows System DSN (or Linux `odbc.ini`) works, finish the setup in **4 simple steps**: save credentials -> test with `mqsicvp` -> reload server -> query in your flow.

---

## Step 1: Save SQL Server Credentials in ACE (`mqsisetdbparms`)

### Option A: Using an Integration Node (`<IntegrationNodeName>`)
```bash
mqsisetdbparms <IntegrationNodeName> -n odbc::<DSN_Name> -u <UserName> -p <Password>
mqsireload <IntegrationNodeName>
```

### Option B: Using an Independent Integration Server (`-w`)
```bash
mqsisetdbparms -w <WorkDirPath> -n odbc::<DSN_Name> -u <UserName> -p <Password>
```
*(Restart `IntegrationServer` afterward so it loads the updated credentials!)*

---

## Step 2: Verify the Connection with `mqsicvp`

Never guess inside a running flow — run **`mqsicvp`** in your ACE Console first:

```bash
# Test against Integration Node <IntegrationNodeName>
mqsicvp <IntegrationNodeName> -n <DSN_Name>

# Or test against an Independent Server / explicit DSN + login
mqsicvp -w <WorkDirPath> -n <DSN_Name>
```

<details data-type="output">
<summary>Expected Output When Connected</summary>

```text
BIP8299I: User '<UserName>' from security resource name 'odbc::<DSN_Name>' will be used for connection to datasource '<DSN_Name>'.
BIP8290I: Verification passed for the ODBC environment.
BIP8071I: Successful command completion.
```

</details>

---

## Step 3: Query SQL Server Inside a `Compute` Node

1. Select your **`Compute`** node -> **Properties -> Basic**.
2. Set **Data source = `<DSN_Name>`**.
3. Query using parameterized ESQL **`PASSTHRU`**:

```esql
SET Environment.Db.Row[] = PASSTHRU(
    'SELECT TOP 1 CUSTOMER_NAME, STATUS FROM dbo.<TableName> WHERE ORDER_ID = ?'
    VALUES(InputRoot.JSON.Data.orderId)
);

SET OutputRoot.JSON.Data.customer = COALESCE(Environment.Db.Row[1].CUSTOMER_NAME, 'Not Found');
```

<details data-type="output">
<summary>Expected Output</summary>

```json
{
  "customer": "<CustomerName>"
}
```

</details>

---

## Alternative: `JDBCProviders` Policy (`Mapping` and `JavaCompute`)

If you use a **`Mapping`** node or **`JavaCompute`** (`getJDBCType4Connection`), create a Policy (`Type = JDBCProviders`, e.g. `{<PolicyProjectName>}:<JdbcPolicyName>`) instead of ODBC:

```xml
<policies>
  <policy policyType="JDBCProviders" policyName="<JdbcPolicyName>">
    <databaseName><DatabaseName></databaseName>
    <databaseType>Microsoft_SQL_Server</databaseType>
    <type4DriverClassName>com.microsoft.sqlserver.jdbc.SQLServerDriver</type4DriverClassName>
    <type4DatasourceClassName>com.microsoft.sqlserver.jdbc.SQLServerDataSource</type4DatasourceClassName>
    <connectionUrlFormat>jdbc:sqlserver://[serverName]:[portNumber];databaseName=[databaseName];encrypt=true;trustServerCertificate=true</connectionUrlFormat>
    <serverName>localhost</serverName>
    <portNumber>1433</portNumber>
    <jarsURL><PathToJdbcDriversFolder></jarsURL>
    <securityIdentity><SecurityIdentityName></securityIdentity>
  </policy>
</policies>
```

Then register the matching JDBC login:
```bash
mqsisetdbparms <IntegrationNodeName> -n jdbc::<SecurityIdentityName> -u <UserName> -p <Password>
mqsireload <IntegrationNodeName>
```

---

## Top 5 SQL Server Setup Errors & Fixes

| Symptom / Error | Exact Cause | Fix |
| :--- | :--- | :--- |
| `Data source name not found` | Created **32-bit** DSN instead of **64-bit** System DSN on Windows | Recreate inside `C:\Windows\System32\odbcad32.exe` -> **System DSN** |
| Works in terminal, fails in flow | Used **User DSN** instead of **System DSN** (or forgot `ODBCINI` on Linux) | Always use **System DSN** on Windows / export `ODBCINI` before `mqsistart` |
| Connection refused / timeout | SQL Server **TCP/IP** protocol disabled, port `1433` blocked, or Browser service off | Check **`netstat -ano \| findstr :1433`** (`LISTENING`) & `Test-NetConnection -Port 1433`; enable TCP/IP `1433` (and **SQL Server Browser** UDP `1434` for named instances) |
| `Login failed for user` / old password | Ran `mqsisetdbparms` while server was running without reloading | Run `mqsireload <IntegrationNodeName>` (or restart Independent `IntegrationServer`) |
| `PKIX` / SSL verify error (ODBC 18 / JDBC) | Self-signed SQL Server cert rejected | Set `TrustServerCertificate=Yes` (ODBC) or `trustServerCertificate=true` (JDBC URL) |

---

**Next Section — Monitoring, Tracing & Troubleshooting:** [Monitor and Administer Flows with ACE Web UI and REST Admin Port →](#topic-195)

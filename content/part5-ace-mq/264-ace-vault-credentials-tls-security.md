---
id: topic-264
slug: ace-vault-credentials-tls-security
topicNumber: 264
title: "ACE Vault, Credentials & TLS Security (mqsivault, mqsicredentials & Keystores)"
part: 'Part 5: ACE & MQ'
sectionNumber: 7
sectionTitle: 'Integration Nodes & Integration Servers'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Store encrypted database, Kafka, HTTP, and REST API secrets in the ACE Vault with mqsivault and mqsicredentials, and configure TLS keystores/truststores in server.conf.yaml."
object: "ACE Vault & TLS"
action: "Encrypt Credentials & Enable HTTPS"
commandName: "mqsivault & mqsicredentials"
synonyms:
  - "mqsivault"
  - "mqsicredentials"
  - "ace vault"
  - "vault key"
  - "vault.rc"
  - "keystore truststore server.conf.yaml"
  - "https tls ace"
  - "mqsisetdbparms vs mqsicredentials"
---
# ACE Vault, Credentials & TLS Security (`mqsivault`, `mqsicredentials` & Keystores)

In modern ACE 12/13 (especially **Independent Integration Servers** and **containers**), secrets like database passwords, REST API Bearer tokens, Kafka SASL passwords, and keystore passphrases are stored encrypted in the **ACE Vault** using **`mqsivault`** and **`mqsicredentials`**.

---

## 1. `mqsisetdbparms` vs. `mqsicredentials` (ACE Vault)

| Feature | **`mqsisetdbparms`** *(Classic)* | **`mqsivault` + `mqsicredentials`** *(Modern Standard)* |
| :--- | :--- | :--- |
| **Works With** | Integration Nodes (`MyNode`) & Servers | Independent Servers, Integration Nodes & External Directory Vaults |
| **Encryption** | Broker registry (`mqsisetdbparms`) | AES-256 encrypted Vault locked by a **Vault Key** |
| **CI/CD & Docker Friendly** | Requires running broker/work-dir | Yes — create/populate offline or mount a shared external Vault |
| **Credential Types** | `odbc::`, `jdbc::`, `mq::`, `rest::`, etc. | Typed (`--credential-type odbc`, `rest`, `http`, `kafka`, `mq`, `smtp`, `keystore`) |

---

## 2. Create an ACE Vault & Store Credentials

### Step 1: Create the Encrypted Vault
```bash
# For an Independent Integration Server work directory
mqsivault --work-dir C:\ACE\Server1 --create --vault-key MyStrongVaultKey123!

# Or for an Integration Node
mqsivault --integration-node MyNode --create --vault-key MyStrongVaultKey123!
```

### Step 2: Add Database, REST API, Kafka, or MQ Credentials
```bash
# 1. ODBC SQL Server credential (matches Data source = 'SalesDB')
mqsicredentials --work-dir C:\ACE\Server1 --vault-key MyStrongVaultKey123! \
  --create --credential-type odbc --credential-name SalesDB \
  --username svc_ace --password "DbPassword123!"

# 2. REST / HTTP Bearer Token or Basic Auth (referenced by Security identity on RESTRequest/HTTPRequest)
mqsicredentials --work-dir C:\ACE\Server1 --vault-key MyStrongVaultKey123! \
  --create --credential-type rest --credential-name PartnerApiCred \
  --api-key "sk_live_abc123"

# 3. Apache Kafka SASL SCRAM / PLAIN credential
mqsicredentials --work-dir C:\ACE\Server1 --vault-key MyStrongVaultKey123! \
  --create --credential-type kafka --credential-name KafkaBrokerCred \
  --username kafka_app --password "KafkaSecret!"

# 4. Report (verify) stored credential names without exposing passwords
mqsicredentials --work-dir C:\ACE\Server1 --vault-key MyStrongVaultKey123! --report
```

### Step 3: Provide the Vault Key at Server Startup
Either pass `--vault-key` (or `--vaultrc-location` pointing to a `.vaultrc` file created with `--export`) when starting the server:
```bash
IntegrationServer --work-dir C:\ACE\Server1 --vault-key MyStrongVaultKey123!
```

---

## 3. Enable HTTPS / TLS in `server.conf.yaml`

To serve `https://...:7843` on **`HTTPInput`** or verify server certificates on outbound **`HTTPRequest` / `RESTRequest`**:

1. Store keystore & truststore passwords in the Vault (or `mqsisetdbparms`):
```bash
mqsicredentials --work-dir C:\ACE\Server1 --vault-key MyStrongVaultKey123! \
  --create --credential-type keystore --credential-name ServerKeystorePass --password "KeystoreSecret!"
mqsicredentials --work-dir C:\ACE\Server1 --vault-key MyStrongVaultKey123! \
  --create --credential-type truststore --credential-name ClientTrustPass --password "TruststoreSecret!"
```

2. Configure **`ResourceManagers -> HTTPSConnector`** and **`JVM`** in `server.conf.yaml`:
```yaml
ResourceManagers:
  HTTPSConnector:
    ListenerPort: 7843
    KeystoreFile: 'C:/ACE/certs/server-keystore.p12'
    KeystoreType: 'PKCS12'
    KeystorePass: 'ServerKeystorePass'
    TruststoreFile: 'C:/ACE/certs/client-truststore.p12'
    TruststoreType: 'PKCS12'
    TruststorePass: 'ClientTrustPass'
    ClientAuth: false   # Set true for mutual TLS (mTLS)
```

> [!CAUTION]
> **Never commit `vault.rc` or plaintext vault keys to Git!** Store the vault key in your CI/CD secret store, Kubernetes Secret, or OS environment (`MQSI_VAULT_KEY` / `--vault-key` prompt) in production.

---

**See also:** [Independent Servers & `server.conf.yaml`](#topic-186) · [Database Credentials & `mqsicvp`](#topic-218) · [ACE Web UI & REST Admin](#topic-195)

---
id: topic-265
slug: dfdl-schemas-csv-fixed-width
topicNumber: 265
title: "DFDL Schemas: Parsing & Serializing CSV, Fixed-Width & Flat Files"
part: 'Part 5: ACE & MQ'
sectionNumber: 3
sectionTitle: 'Message Flows & Execution Model'
versionBadge: 'ACE 12.0'
difficulty: Intermediate
readingTime: 4 min read
shortDescription: "Model CSV, pipe-delimited, fixed-width COBOL/mainframe, and custom text formats using Data Format Description Language (DFDL) schemas in ACE."
object: "DFDL Message Model"
action: "Parse & Serialize Structured Text"
commandName: "DFDL Parser & Message Model"
synonyms:
  - "dfdl"
  - "dfdl schema"
  - "csv parser ace"
  - "fixed width file ace"
  - "inputroot.dfdl"
  - "dfdl lengthkind explicit"
  - "dfdl separator"
  - "cobol copybook ace"
---
# DFDL Schemas: Parsing & Serializing CSV, Fixed-Width & Flat Files

**DFDL (Data Format Description Language)** is an open-standard XML Schema extension used in ACE to parse and serialize **non-XML/non-JSON formats** — such as **CSV**, **pipe/tab-delimited files**, **fixed-width records**, **ISO 8583**, and **COBOL copybooks** — straight into a typed logical tree (`InputRoot.DFDL.*`).

---

## 1. DFDL Workflow in 4 Steps

1. **Create a Library & Message Model:** In ACE Toolkit, create a **Shared Library** (so multiple flows reuse the schema) -> **New -> Message Model** -> choose **CSV**, **Record-oriented text**, **COBOL**, or **Other**.
2. **Define Elements & Delimiters:**
   - **CSV / Delimited:** Set **Separator** = `,` (or `|`), **Terminator** = `%CR;%LF;` (or `%NL;`), and **First line is header** = `true` / `false`.
   - **Fixed-Width:** Set **`dfdl:lengthKind="explicit"`** and **`dfdl:length="10"`** (plus `textPadKind="padChar"` and `textStringPadChar=" "`).
3. **Test Before Running Any Flow:** In the DFDL Editor, click **Test Parse Model** and **Test Serialize Model** on sample `.csv` / `.txt` files right inside the Toolkit!
4. **Configure the Input Node:** On **`FileInput`**, **`MQInput`**, or **`ResetContentDescriptor`**:
   - **Message domain** = `DFDL`
   - **Message model** = `{<SchemaNamespace>}:<ModelName>` (automatically populated when referencing the Library)
   - **Message** = `<RootElementName>` (e.g., `OrderCsv`)

---

## 2. Minimal DFDL Snippet for a CSV Record

```xml
<xsd:element name="CustomerCsv">
  <xsd:complexType>
    <xsd:sequence dfdl:separator="">
      <!-- Repeating record rows terminated by newline (%NL; matches LF or CRLF) -->
      <xsd:element name="record" maxOccurs="unbounded" dfdl:terminator="%NL;">
        <xsd:complexType>
          <xsd:sequence dfdl:separator="," dfdl:separatorPosition="infix">
            <xsd:element name="customerId" type="xsd:string" />
            <xsd:element name="fullName"   type="xsd:string" />
            <xsd:element name="balance"    type="xsd:decimal" />
          </xsd:sequence>
        </xsd:complexType>
      </xsd:element>
    </xsd:sequence>
  </xsd:complexType>
</xsd:element>
```

---

## 3. Convert DFDL CSV to JSON in ESQL

```esql
BROKER SCHEMA com.acme.batch

CREATE COMPUTE MODULE CsvToJson_Compute
    CREATE FUNCTION Main() RETURNS BOOLEAN
    BEGIN
        CALL CopyMessageHeaders();
        CREATE LASTCHILD OF OutputRoot DOMAIN('JSON');
        CREATE FIELD OutputRoot.JSON.Data.customers IDENTITY (JSON.Array)customers;

        DECLARE rowRef REFERENCE TO InputRoot.DFDL.CustomerCsv.record[1];
        DECLARE i INTEGER 1;

        WHILE LASTMOVE(rowRef) DO
            SET OutputRoot.JSON.Data.customers.Item[i].id      = rowRef.customerId;
            SET OutputRoot.JSON.Data.customers.Item[i].name    = TRIM(rowRef.fullName);
            SET OutputRoot.JSON.Data.customers.Item[i].balance = rowRef.balance;
            SET i = i + 1;
            MOVE rowRef NEXTSIBLING REPEAT TYPE NAME;
        END WHILE;
        RETURN TRUE;
    END;
END MODULE;
```

<details data-type="output">
<summary>Sample CSV Input -> Resulting JSON Output</summary>

```json
// Input CSV line:
// C-101,Mona Adel,2450.50

{
  "customers": [
    {
      "id": "C-101",
      "name": "Mona Adel",
      "balance": 2450.50
    }
  ]
}
```

</details>

> [!TIP]
> **Use `%NL;` Instead of `%LF;` or `%CR;%LF;`:** Using `%NL;` as the row terminator accepts files generated on both Windows (`CRLF`) and Linux (`LF`), avoiding frustrating trailing-`\r` parse failures! Also use `FileInput` **Record detection = `Parsed Record`** on multi-million-row CSVs so ACE streams one row per flow run instead of loading the entire file into RAM.

---

**See also:** [Message Domains and Parsers](#topic-144) · [File Nodes (`FileInput`, `FileOutput`)](#topic-161) · [`ResetContentDescriptor`](#topic-153)

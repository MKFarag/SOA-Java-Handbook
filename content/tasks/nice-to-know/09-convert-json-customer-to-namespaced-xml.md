---
topic: Nice to know
linkDomain: ACE & MQ
title: Convert JSON Customer to Namespaced XML with Attribute
---

1. Receive an incoming `JSON` customer payload with `id`, `name`, and `email`.
   ```json
   {
     "id": "C-10",
     "name": "Mona",
     "email": "mona@example.com"
   }
   ```
2. Declare `DECLARE ns NAMESPACE '<NamespaceUri>';`, create `DOMAIN('XMLNSC')`, build `<ns:Customer>` with `NAMESPACE ns NAME 'Customer'`, emit `xmlns:ns` via `(XMLNSC.NamespaceDecl)xmlns:ns`, attach `(XMLNSC.Attribute)id`, and set `ns:Name` and `ns:Email`.
   ```esql
   BROKER SCHEMA <SchemaName>

   DECLARE ns NAMESPACE '<NamespaceUri>';

   CREATE COMPUTE MODULE <ComputeModuleName>
       CREATE FUNCTION Main() RETURNS BOOLEAN
       BEGIN
           CALL CopyMessageHeaders();
           SET OutputRoot.Properties.ContentType = 'application/xml';

           CREATE LASTCHILD OF OutputRoot DOMAIN('XMLNSC');

           DECLARE inRef   REFERENCE TO InputRoot.JSON.Data;
           DECLARE custRef REFERENCE TO OutputRoot;

           CREATE LASTCHILD OF OutputRoot.XMLNSC AS custRef NAMESPACE ns NAME 'Customer';
           SET custRef.(XMLNSC.NamespaceDecl)xmlns:ns = ns;
           SET custRef.(XMLNSC.Attribute)id           = COALESCE(inRef.id, '');
           SET custRef.ns:Name                        = COALESCE(inRef.name, '');
           SET custRef.ns:Email                       = COALESCE(inRef.email, '');

           RETURN TRUE;
       END;
   END MODULE;
   ```
   ```explain
   1: Declares the broker schema namespace containing this transformation module.
   3: Binds module-level `NAMESPACE` constant `ns` to `<NamespaceUri>` for reuse across elements and declarations.
   5: Defines the ESQL `Compute` module building namespaced `XMLNSC` output.
   6: Declares the `Main()` entry point returning `BOOLEAN`.
   7: Begins the function body.
   8: Copies `Properties` and transport headers to `OutputRoot`.
   9: Sets `Properties.ContentType` to `'application/xml'` for XML output serialization.
   11: Attaches the `XMLNSC` parser domain root at the end of `OutputRoot`.
   13: Points cursor `inRef` at the incoming `InputRoot.JSON.Data` object.
   14: Initializes placeholder `REFERENCE` `custRef` before rebinding it via `CREATE LASTCHILD ... AS`.
   16: Creates the root `<ns:Customer>` element in namespace `ns` and binds `custRef` to it.
   17: Explicitly emits the `xmlns:ns="<NamespaceUri>"` namespace declaration attribute on `<ns:Customer>` so ACE uses the clean `ns:` prefix instead of auto-generated `NS1:`.
   18: Adds unprefixed XML attribute `id="..."` on `<ns:Customer>` via `(XMLNSC.Attribute)`.
   19: Creates child element `<ns:Name>` inside `<ns:Customer>` in namespace `ns`.
   20: Creates child element `<ns:Email>` inside `<ns:Customer>` in namespace `ns`.
   22: Returns `TRUE` to emit the namespaced XML document downstream.
   23: Ends `Main()`.
   24: Ends the `Compute` module.
   ```
   > Note: Setting `(XMLNSC.NamespaceDecl)xmlns:ns = ns` explicitly emits the `xmlns:ns` declaration with the clean `ns` prefix on `<ns:Customer>`.
3. Verify the namespaced `XMLNSC` output message.
   ```xml
   <ns:Customer xmlns:ns="<NamespaceUri>" id="C-10">
     <ns:Name>Mona</ns:Name>
     <ns:Email>mona@example.com</ns:Email>
   </ns:Customer>
   ```

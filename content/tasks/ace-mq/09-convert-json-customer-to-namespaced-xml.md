---
topic: ACE & MQ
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
   > Note: Setting `(XMLNSC.NamespaceDecl)xmlns:ns = ns` explicitly emits the `xmlns:ns` declaration with the clean `ns` prefix on `<ns:Customer>`.
3. Verify the namespaced `XMLNSC` output message.
   ```xml
   <ns:Customer xmlns:ns="<NamespaceUri>" id="C-10">
     <ns:Name>Mona</ns:Name>
     <ns:Email>mona@example.com</ns:Email>
   </ns:Customer>
   ```

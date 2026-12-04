---
topic: ACE & MQ
title: Connect and Test the Database (SQL Server with ACE through an ODBC DSN)
---

1. Open SSMS, connect to the server, choose Windows Authentication, and select Trust server certificate.
2. Right-click the server, open Properties, then Security, and select SQL Server and Windows authentication mode.
   ![Server authentication mode](./images/15-connect-and-test-the-database-sql-server-with-ace-through-an-odbc-dsn-step-2.png)
3. Create the database and tables, either from the UI or with queries.
4. Create the user and give it permissions, either from the UI or with the query below.
   > Note: This assumes the database and tables were already created from the UI.

   > Note: The same can be done from the UI: Server > Security > Logins > right-click > New Login, then configure its properties.
   ```sql
   USE DatabaseName;
   GO

   CREATE LOGIN UserName
   WITH PASSWORD = 'Password',
   DEFAULT_DATABASE = DatabaseName,
   CHECK_POLICY = ON,
   CHECK_EXPIRATION = OFF;
   GO

   CREATE USER UserName FOR LOGIN UserName;

   ALTER ROLE db_datareader ADD MEMBER UserName;
   ALTER ROLE db_datawriter ADD MEMBER UserName;
   GO
   ```
5. Open SQL Server Configuration Manager.
6. Go to SQL Server Network Configuration, then Protocols for YourServer, then TCP/IP, and enable the protocol.
7. Open the IP Addresses tab, go to IPAll, and make sure the values match the image.
   ![TCP/IP IPAll settings](./images/15-connect-and-test-the-database-sql-server-with-ace-through-an-odbc-dsn-step-7.png)
8. Go to SQL Server Services, select SQL Server (YourServer), and restart it.
9. Check that the server is listening on the port from the command prompt.
   ```bash
   netstat -ano | findstr :1433
   ```
10. Open ODBC Data Sources (64-bit) as administrator.
11. Go to System DSN and click Add.
12. Select ODBC Driver 17 for SQL Server and enter the DSN name.
13. Set the server to `localhost,1433`.
14. Click Next, select SQL Server authentication, and enter the username and password created earlier.
15. Click Next twice, then select Use strong encryption for data and Trust server certificate.
16. Click Finish, then Test Data Source, and confirm that you see TESTS COMPLETED SUCCESSFULLY!
17. Open the IBM App Connect Enterprise Console, bind the Integration Node to the ODBC DSN credentials using `mqsisetdbparms`, and reload the node with `mqsireload`.
    ```bash
    mqsisetdbparms <IntegrationNodeName> -n odbc::<DSN_Name> -u <UserName> -p <Password>
    mqsireload <IntegrationNodeName>
    ```
    > Note: For an Independent Integration Server, run `mqsisetdbparms -w <WorkDirPath> -n odbc::<DSN_Name> -u <UserName> -p <Password>` and restart the server.
18. Verify the ODBC connection from ACE using `mqsicvp` and confirm you see `BIP8290I: Verification passed for the ODBC environment.`.
    ```bash
    mqsicvp <IntegrationNodeName> -n <DSN_Name>
    ```
19. In ACE, enter the DSN name in the Compute node properties.
    ![DSN in the Compute node properties](./images/15-connect-and-test-the-database-sql-server-with-ace-through-an-odbc-dsn-step-17.png)
    > Note: To read from and write to the database, see [Database CRUD Statements (SELECT, INSERT, UPDATE, DELETE) & Transactions](#topic-269), [Database Queries with PASSTHRU, Parameters & ODBC Setup](#topic-239), and [Configure Database Credentials, Verify with mqsicvp, and Query SQL Server](#topic-218).

Optional: Create a Database Definition (.dbm) for ESQL Content Assist (Ctrl+Space)
20. Download the Microsoft JDBC Driver for SQL Server ZIP from [Microsoft Learn](https://learn.microsoft.com/en-us/sql/connect/jdbc/download-microsoft-jdbc-driver-for-sql-server), extract it to a permanent short path without spaces (for example `C:\sqljdbc_13.6\`), and locate the Java 8 JAR `mssql-jdbc-<version>.jre8.jar` inside `enu\jars\`.
    > Note: IBM ACE 12.0.x Toolkit runs on Java 8 (JRE 1.8) — always pick the `.jre8.jar` file (never `.jre11.jar`, `-javadoc.jar`, or `-sources.jar`) to avoid `UnsupportedClassVersionError`.
21. In ACE Toolkit, open `Data Source Explorer` (`Window > Show View > Other... > Data Management > Data Source Explorer`), right-click `Database Connections > New...`, select `SQL Server`, enter a Connection Name (for example `ACE_db`), and click `Next`.
22. Choose a built-in SQL Server JDBC driver template, open `Edit Driver Definition` (`JAR List`), remove any default missing JAR placeholder (such as `sqljdbc4.jar`), add `mssql-jdbc-<version>.jre8.jar`, confirm Driver Class is `com.microsoft.sqlserver.jdbc.SQLServerDriver`, fill Database, Host (`localhost`), Port (`1433`), SQL User and Password (check `Save password`), and click `Test Connection` until you see `Connection succeeded.`, then click `Finish`.
    ```text
    jdbc:sqlserver://localhost:1433;databaseName=<DatabaseName>;trustServerCertificate=true
    ```
    > Note: Newer Microsoft JDBC drivers (10.2+) default to `encrypt=true`, so append `;trustServerCertificate=true` (or `;encrypt=false` on local dev) if `Test Connection` fails with an SSL/certificate error. Afterward, expand `Schemas > dbo > Tables` in `Data Source Explorer` to verify your tables appear.
23. Make sure `Project > Build Automatically` is checked, then go to `File > New > Other... > Integration Development > Database Definition`, create a new `Data design project` (click `No` if prompted to open the `Data` perspective), choose `SQL Server` with the matching version, pick your tested JDBC connection, select the `dbo` schema and required tables, and click `Finish`.
    > Note: Database definitions (`.dbm`) must live inside a Data Design Project — never inside a Shared Library — so `dbmbuilder` indexes schemas, tables, and columns for ESQL validation and Content Assist.
24. Link the Data Design Project to your Application in `Application Development` view by right-clicking your Application, selecting `Manage included projects`, checking your Data Design Project, and clicking `OK`.
    > Note: A Data Design Project can only be included in one Application or Static Library at a time.
25. Open your `.esql` file and press `Ctrl+Space` after `FROM Database.` (capital `D`) or `FROM Database.dbo.` to autocomplete schemas and tables, and after `<alias>.` inside `SELECT` or `WHERE` to autocomplete columns, then save (`Ctrl+S`) and confirm the `Problems` view shows no `Unresolvable database table reference` warning.
    ```esql
    SET Environment.Variables.Customers[] =
        SELECT c.*
        FROM Database.dbo.CUSTOMERS AS c
        WHERE c.ID = id;
    ```
    > Note: Always type `Database.` with a capital `D` (not `database.` or `DATABASE.`) and keep no syntax errors above your cursor. For full details and troubleshooting, see [Database Definitions (.dbm), Data Design Projects & ESQL Content Assist (Ctrl+Space)](#topic-271).

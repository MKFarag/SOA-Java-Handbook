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

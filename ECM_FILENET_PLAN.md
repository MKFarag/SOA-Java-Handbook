# ECM & IBM FileNet P8 Standalone Plan (`Part 7: ECM & FileNet`)

> **Status:** Approved & In Execution (`/goal`)  
> **Architecture:** Standalone **Part 7: ECM & FileNet** (`content/part7-ecm-filenet/`, 7 Sections, **32 topics** `topic-272`–`topic-303`) — keeping `Tasks` completely separate (`Tasks` untouched).  
> **Language:** 100% Simple English (W3Schools style).  
> **Code Blocks:** Interactive **`OG` (Original PDF Code)** toggle + **`Explain` (Line-by-Line Breakdown)** + **`Wrap`** + **`Copy`** + Image Lightbox Zoom inside `TopicView`.

---

## 1. Curriculum Structure (`Part 7: ECM & FileNet` — 7 Sections, 32 Topics)

| Sec # | Section Title | Topics | Range | Focus |
| :---: | :--- | :---: | :---: | :--- |
| **1** | **ECM & FileNet Foundations** | 3 | `272`–`274` | ECM discipline & 7-stage lifecycle; FileNet P8 5-layer architecture; centralized ACCE vs ICN console & naming reference. |
| **2** | **Data Design & Content Modeling** | 4 | `275`–`278` | Object Stores & Document Classes (inheritance); Property Templates vs Property Definitions; Choice Lists & post-creation assignment; Taxonomy, Versioning & Entry Templates. |
| **3** | **Security, ACLs & Bulk Remediation** | 3 | `279`–`281` | 6-layer FileNet security model & ACLs; Viewer vs Editor permissions & `#CREATOR-OWNER` vs `Modification Access Required`; Bulk Security remediation (`Batch Operations`). |
| **4** | **Search, SearchSQL & Content Navigator** | 4 | `282`–`285` | Metadata vs CBR/CSS search; FileNet P8 SearchSQL syntax & pitfalls; ICN Search Templates & Multi-Class Search; ICN Repositories, Desktops & Themes (+ Base64 1,614-char limit). |
| **5** | **Automation, Events & FileNet Java API** | 5 | `286`–`290` | Events, Subscriptions & Event Actions; **Libraries Reference** (`Jace.jar`, `log4j-1.2.17.jar`, `xlxpScanner.jar`, `xlxpScannerUtils.jar` + Drive links + Eclipse/CLI/Maven); `EventActionHandler` anatomy; FileNet Java API Cookbook; Audit Events & Workflow overview. |
| **6** | **Hands-On Labs (Labs 1–10)** | 10 | `291`–`300` | Clean, de-duplicated step-by-step walkthroughs for Labs 1–10 with curated PDF screenshots, clean enterprise examples, and `OG` + `Explain` toggles on code blocks. *(Ready for future Labs 11–13 in `304+`.)* |
| **7** | **Finance Payable BRD Project & Cheat Sheet** | 3 | `301`–`303` | Translating `Finance_Payable_BRD_v1.8` to FileNet design; End-to-End BRD Build + Compiler-Verified `PayableAutoFilingHandler` + QA Tests; Master Cheat Sheet & Labs Index. |

---

## 2. Google Drive Libraries Reference

**Drive Folder:** [ECM Drive](https://drive.google.com/drive/folders/1l13YBbVBJnv8PYPSFzDVUAUU_6c9ZRvC) · [Libraries Folder](https://drive.google.com/drive/folders/1_VAi7iFeYX6xzArcirwyBZHp_ueXsNpr)

- `Jace.jar.zip`: https://drive.google.com/file/d/1t3lFsnoNVVcdc1FqwtAdF3Wvw_B7n2le/view?usp=drivesdk
- `log4j-1.2.17.jar.zip`: https://drive.google.com/file/d/12q18Bs6Fj0s90-b1daMFevkwDo40iec2/view?usp=drivesdk
- `xlxpScanner.jar.zip`: https://drive.google.com/file/d/1BiRSBEgmHnS4FB8R_pRL37yDLyaw2qO3/view?usp=drivesdk
- `xlxpScannerUtils.jar.zip`: https://drive.google.com/file/d/1XL8mXryvjo8d4pJjQ2fCpXiCZ97NSylc/view?usp=drivesdk

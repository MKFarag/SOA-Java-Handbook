---
id: topic-290
slug: filenet-audit-events-and-workflow-overview
topicNumber: 290
title: Audit Events & Workflow Overview
part: 'Part 7: ECM & FileNet'
sectionNumber: 5
sectionTitle: 'Automation, Libraries & Java API'
versionBadge: FileNet P8 5.7
difficulty: Intermediate
readingTime: 3 min read
shortDescription: >-
  Differentiate FileNet Audit Definitions, Event Subscriptions, Document Retention
  mechanisms, and full BPM Workflows when translating enterprise specs.
prerequisites:
  - 'FileNet Java API Cheat Sheet'
object: Auditing & Governance
action: Compare Mechanisms
commandName: Audit Definitions vs Subscriptions
synonyms:
  - Audit Definition
  - Auditing tab
  - RetentionYears
  - ClosureDate
  - Maker Checker BPM workflow
---

# Audit Events & Workflow Overview

When reading real enterprise specifications (like the [Finance Payable BRD](#topic-301)), requirements often mix **Auditing**, **Event Automation**, **Retention**, and **BPM Workflows**. Picking the lightest built-in FileNet mechanism avoids over-engineering.

---

## Comparing FileNet Automation & Compliance Features

| Feature | Configured Where in ACCE | Best Used For | Example Requirement |
| :--- | :--- | :--- | :--- |
| **Audit Definitions** | `Document Class > Audit Definitions` *(Auditing tab)* | Immutable compliance trail logging *who* created, viewed, updated, or deleted a document | *"Record every change and upload event on Payable documents indefinitely"* |
| **Event Action + Subscription** | `Events Actions + Class Subscriptions` | Headless backend side-effects triggered on save (`Creation Event`, `Checkin Event`) | *"Generate `SerialNumber` automatically, compute `ClosureDate`, or auto-file by transaction date"* |
| **SMTP Notification Subscription** | Custom Event Action sending JavaMail / SMTP | Alerting users via email when no custom UI dashboard exists | *"Email requester upon archival completion without building a custom portal"* |
| **IBM Case / FileNet Workflow (BPM)** | Workflow / Case Manager Designer | Multi-step human approval queues (`Maker -> Checker -> Manager`) with UI tasks & SLAs | *"Require supervisor sign-off before releasing invoice payment"* |

---

## Retention Calculation vs. Disposition Execution

- **Indefinite Retention (e.g., Banking Payable BRD):** No auto-delete schedule runs. Documents remain governed and archived until an authorized Compliance Officer explicitly initiates disposition.
- **Time-Boxed Retention (e.g., Lab 10):** A custom numeric field (`RetentionYears >= 1`) drives an Event Action that stamps `ClosureDate = DateCreated + RetentionYears` right after upload, making compliance expirations easy to audit with a single SearchSQL query (`WHERE ClosureDate <= 2026-12-31T23:59:59.000`).

> [!TIP]
> **Watch Out for Out-of-Scope BPM:** When an archival BRD specifies *"No Check-Out / Check-In or Approval UI required"* (pure Ingestion + Archival + Auditing), use lightweight **Audit Definitions + Event Actions** rather than spinning up full Process Engine workflows!

You have now mastered all core ECM & FileNet P8 concepts! Put every skill into practice starting with [Lab 1: Document Class, Properties & Upload →](#topic-291).

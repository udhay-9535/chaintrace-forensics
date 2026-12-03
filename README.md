# ChainTrace-Forensics

### Blockchain-Enabled Digital Evidence Integrity & Forensic Chain-of-Custody Platform

[![Project](https://img.shields.io/badge/Project-ChainTrace--Forensics-111827?style=for-the-badge)](#)
[![Domain](https://img.shields.io/badge/Domain-Digital%20Forensics-2563eb?style=for-the-badge)](#)
[![Blockchain](https://img.shields.io/badge/Technology-Blockchain-7c3aed?style=for-the-badge)](#)
[![Security](https://img.shields.io/badge/Focus-Evidence%20Integrity-059669?style=for-the-badge)](#)
google drive link of complete report https://drive.google.com/drive/folders/1IL-3D5tuD8a755T3r21QDTQeN_mQjDsz
**ChainTrace-Forensics** is a blockchain-enabled digital forensics platform designed to preserve the integrity, authenticity, traceability, and chain of custody of digital evidence throughout the forensic investigation lifecycle.

The system combines **cryptographic hashing, secure evidence management, blockchain-based verification, access control, and auditability** to provide a tamper-evident framework for managing digital evidence.

---

## Overview

Digital evidence is highly sensitive and can be altered, duplicated, deleted, or improperly handled during an investigation. Conventional evidence-management systems may rely heavily on centralized databases and manually maintained records, making independent verification of evidence history challenging.

ChainTrace-Forensics addresses this challenge by maintaining a **verifiable chain of custody** and associating evidence records with cryptographic integrity proofs.

The platform is designed around the following principle:

> **Evidence should remain verifiable from acquisition to final forensic reporting.**

---

## Core Objectives

* Establish a reliable digital chain of custody.
* Preserve the integrity of collected digital evidence.
* Detect unauthorized or accidental evidence modification.
* Provide cryptographic verification of evidence authenticity.
* Maintain traceable records of evidence-related activities.
* Implement controlled access to forensic evidence.
* Improve transparency and accountability during investigations.
* Provide a foundation for secure and auditable digital forensic workflows.

---

# System Architecture

```text
                         ┌───────────────────────┐
                         │     Investigator      │
                         │      / Analyst        │
                         └───────────┬───────────┘
                                     │
                                     ▼
                         ┌───────────────────────┐
                         │    Web Application    │
                         │    Investigation UI   │
                         └───────────┬───────────┘
                                     │
                                     ▼
                         ┌───────────────────────┐
                         │      Backend API      │
                         │ Authentication / RBAC │
                         └───────────┬───────────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              │                      │                      │
              ▼                      ▼                      ▼
      ┌───────────────┐      ┌───────────────┐      ┌───────────────┐
      │    Evidence   │      │   Forensic    │      │ Chain of      │
      │   Management  │      │    Analysis   │      │    Custody     │
      └───────┬───────┘      └───────────────┘      └───────┬───────┘
              │                                               │
              ▼                                               ▼
      ┌───────────────┐                              ┌────────────────┐
      │ Cryptographic │                              │   Blockchain   │
      │    Hashing    │─────────────────────────────▶│     Ledger     │
      └───────┬───────┘                              └────────────────┘
              │
              ▼
      ┌────────────────┐
      │ Secure Evidence│
      │    Storage     │
      └────────────────┘
```

---

# Evidence Lifecycle

ChainTrace-Forensics models evidence handling as a controlled lifecycle.

```text
┌───────────────┐
│    Acquire    │
└───────┬───────┘
        │
        ▼
┌───────────────┐
│    Register   │
└───────┬───────┘
        │
        ▼
┌───────────────┐
│ Hash Evidence │
└───────┬───────┘
        │
        ▼
┌───────────────┐
│ Record Proof  │
│  on Blockchain│
└───────┬───────┘
        │
        ▼
┌───────────────┐
│    Analyze    │
└───────┬───────┘
        │
        ▼
┌───────────────┐
│ Track Custody │
└───────┬───────┘
        │
        ▼
┌───────────────┐
│   Verify      │
│   Integrity   │
└───────┬───────┘
        │
        ▼
┌───────────────┐
│    Report     │
└───────────────┘
```

---

# Key Features

## 1. Digital Evidence Management

Centralized management of forensic evidence and associated metadata.

Each evidence item can be associated with:

* Unique Evidence ID
* Case ID
* Evidence type
* Acquisition timestamp
* Investigator information
* Cryptographic hash
* Current status
* Chain-of-custody history
* Verification status

---

## 2. Cryptographic Integrity Verification

ChainTrace-Forensics uses cryptographic hashing to create a unique fingerprint for evidence.

```text
                    Evidence File
                         │
                         ▼
                  Cryptographic Hash
                         │
                         ▼
                    SHA-256 Hash
                         │
                ┌────────┴────────┐
                │                 │
                ▼                 ▼
        Evidence Record      Blockchain Record
```

During verification, the evidence can be hashed again and compared with the previously registered hash.

```text
Current Hash
     │
     ▼
   Compare
     │
     ▼
Registered Hash
     │
 ┌───┴────┐
 │        │
 ▼        ▼
MATCH   MISMATCH
 │        │
 ▼        ▼
Valid   Integrity
        Warning
```

---

## 3. Blockchain-Based Chain of Custody

Evidence-related events can be recorded through blockchain transactions, creating a tamper-evident audit trail.

Example events include:

* Evidence acquisition
* Evidence registration
* Evidence transfer
* Evidence access
* Evidence analysis
* Evidence verification
* Investigation closure

Each event may contain:

```text
Evidence ID
Case ID
Action
Investigator ID
Timestamp
Evidence Hash
Transaction Reference
```

---

## 4. Case Management

Investigators can organize evidence within individual forensic cases.

A case may contain:

```text
Case
 ├── Case Information
 ├── Investigators
 ├── Evidence
 ├── Chain of Custody
 ├── Verification Records
 ├── Activity Logs
 └── Final Report
```

---

## 5. Role-Based Access Control

The platform is designed to restrict sensitive operations based on user roles.

Example roles:

| Role             | Responsibility                   |
| ---------------- | -------------------------------- |
| Administrator    | System and user management       |
| Investigator     | Case and evidence investigation  |
| Evidence Officer | Evidence acquisition and custody |
| Auditor          | Review and verification          |

Permissions should follow the **principle of least privilege**.

---

## 6. Auditability

Forensic activities should be traceable through structured activity records.

The audit trail can capture:

* User
* Action
* Resource
* Timestamp
* Status
* Verification information
* Transaction/reference ID

This provides investigators and auditors with a chronological view of evidence handling.

---

# Technology Stack

The implementation can be organized around the following technologies:

### Frontend

* React
* TypeScript / JavaScript
* HTML5
* CSS3
* Tailwind CSS

### Backend

* Node.js
* REST API
* Express.js

### Blockchain

* Ethereum-compatible blockchain
* Solidity
* Smart Contracts
* Ethers.js / Web3

### Database

* MySQL / PostgreSQL

### Security

* SHA-256
* Cryptographic hashing
* Authentication
* Role-Based Access Control
* Secure API communication
* Audit logging

### Development

* Visual Studio Code
* Git
* GitHub
* Node.js
* npm

> Update this section to match the technologies actually implemented in the repository.

---

# Project Structure

```text
chaintrace-forensics/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   ├── utils/
│   └── ...
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── middleware/
│   └── ...
│
├── contracts/
│   ├── contracts/
│   ├── scripts/
│   └── ...
│
├── database/
│   └── ...
│
├── public/
│
├── docs/
│   ├── architecture/
│   ├── screenshots/
│   └── reports/
│
├── .gitignore
├── package.json
├── README.md
└── ...
```

---

# Installation

## Prerequisites

Ensure the following are installed:

* Node.js
* npm
* Git
* Database environment
* Blockchain development environment, if applicable

Verify:

```bash
node --version
npm --version
git --version
```

---

## Clone the Repository

```bash
git clone https://github.com/udhay-9535/chaintrace-forensics.git
```

```bash
cd chaintrace-forensics
```

---

## Install Dependencies

```bash
npm install
```

---

## Environment Configuration

Create a local `.env` file containing the configuration required by the application.

Example:

```env
DATABASE_URL=your_database_url
BLOCKCHAIN_RPC_URL=your_rpc_url
CONTRACT_ADDRESS=your_contract_address
```

Do **not** commit `.env` files or private credentials to the repository.

---

## Run the Application

```bash
npm run dev
```

Use the URL displayed in the terminal to access the application.

---

# Verification Workflow

A typical integrity-verification workflow is:

```text
                  ┌─────────────────┐
                  │ Select Evidence │
                  └────────┬────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │ Generate Current│
                  │      Hash       │
                  └────────┬────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │ Retrieve Stored │
                  │      Hash       │
                  └────────┬────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Compare   │
                    └──────┬──────┘
                           │
                ┌──────────┴──────────┐
                ▼                     ▼
             MATCH                 MISMATCH
                │                     │
                ▼                     ▼
          Integrity OK          Investigation
                                  Required
```

---

# Security Model

ChainTrace-Forensics is designed with security and evidence integrity as primary concerns.

Security considerations include:

* Strong authentication
* Role-based authorization
* Cryptographic evidence hashing
* Tamper-evident records
* Secure evidence storage
* Audit logging
* Input validation
* API access control
* Environment-based secret management
* Least-privilege access

### Sensitive Files


Recommended `.gitignore` entries:

```gitignore
node_modules/
.env
.env.*
dist/
build/
*.log
__pycache__/
*.pyc
```

---

# Research Contribution

ChainTrace-Forensics explores the application of blockchain technology to digital forensic evidence management.

The project focuses on the intersection of:

```text
Digital Forensics
        +
Cryptography
        +
Blockchain
        +
Cybersecurity
        +
Evidence Management
```

The research direction is centered on improving the **verifiability and traceability of digital evidence handling** rather than replacing established forensic procedures or legal standards.

---

# Future Development

Potential extensions include:

* AI-assisted forensic evidence classification
* Automated anomaly detection
* Advanced metadata analysis
* File-carving integration
* Automated forensic report generation
* Distributed evidence storage
* Multi-chain support
* Mobile forensic acquisition workflows
* Advanced investigator authentication
* Real-time evidence monitoring
* Secure cloud deployment
* Digital forensic timeline analysis

---

# Project Status

**Development Status:** Active Development

The repository represents an academic/research implementation of the ChainTrace-Forensics concept. Features and integrations may evolve as development progresses.

---

# Ethical and Legal Use

ChainTrace-Forensics is intended for:

* Authorized digital forensic investigations
* Academic research
* Cybersecurity education
* Evidence-management research
* Controlled laboratory environments

Users must obtain appropriate authorization before collecting, accessing, analyzing, transferring, or storing digital evidence.

The software should be used in accordance with applicable laws, organizational policies, forensic procedures, and evidence-handling standards.

---

# Authors

### Udhay Kiran R

**B.Tech — Computer Science & Engineering (AI & ML)**

**Project:** ChainTrace-Forensics

**Domain:** Digital Forensics | Blockchain | Cybersecurity

---

# Acknowledgements

This project was developed as part of an academic and research initiative exploring secure digital evidence management using blockchain and cryptographic verification techniques.

---

# License

The licensing terms for this project should be defined by the project owner and, where applicable, aligned with institutional requirements.

---

<div align="center">

### ChainTrace-Forensics

**Secure Evidence. Verifiable Integrity. Traceable Custody.**

</div>

# Smart Small Finance Loan Manager - Engineering Documentation

**Version:** 1.0.0  
**Last Updated:** 2025-12-27  
**Target Audience:** Engineering Team  

---

## Table of Contents

1. [Application Overview](#1-application-overview)
2. [Architecture Diagram](#2-architecture-diagram)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [Database Schema](#5-database-schema)
6. [API Reference](#6-api-reference)
7. [Data Flow & Execution](#7-data-flow--execution)
8. [Frontend-Backend Contract](#8-frontend-backend-contract)
9. [Authentication & Security](#9-authentication--security)
10. [Extending the Application](#10-extending-the-application)

---

## 1. Application Overview

### What is Smart Small Finance?

Smart Small Finance Loan Manager is a **microfinance management system** designed for small finance institutions to:

- **Manage Borrowers** - Track individual and company borrowers with KYC details
- **Configure Loan Products** - Define loan types with interest rates, tenure, fees
- **Disburse Loans** - Create loans with EMI calculations and schedules
- **Record Collections** - Track repayments with multiple payment modes
- **Monitor Operations** - Dashboard with real-time statistics
- **Audit Trail** - Complete activity logging for compliance

### Business Entities

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│  BORROWER   │───▶│    LOAN      │───▶│ COLLECTION  │
└─────────────┘    └──────────────┘    └─────────────┘
       │                  │
       │           ┌──────┴──────┐
       │           │             │
       ▼           ▼             ▼
┌─────────────┐ ┌──────────┐ ┌──────────────────┐
│    STAFF    │ │LOAN TYPE │ │ REPAYMENT METHOD │
└─────────────┘ └──────────┘ └──────────────────┘
```

---

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    React Frontend (Vite + TypeScript)            │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │   │
│  │  │  Pages   │ │Components│ │ Contexts │ │   API    │            │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └────┬─────┘            │   │
│  └──────────────────────────────────────────────┼──────────────────┘   │
└─────────────────────────────────────────────────┼───────────────────────┘
                                                  │ HTTP/JSON
                                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              SERVER LAYER                                │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Express.js Backend (Node.js)                  │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │   │
│  │  │  Routes  │ │Middleware│ │ Security │ │  Utils   │            │   │
│  │  └────┬─────┘ └──────────┘ └──────────┘ └──────────┘            │   │
│  │       │                                                          │   │
│  │       ▼                                                          │   │
│  │  ┌──────────┐                                                    │   │
│  │  │   Pool   │ ◀─── Connection Pool (pg)                         │   │
│  │  └────┬─────┘                                                    │   │
│  └───────┼─────────────────────────────────────────────────────────┘   │
└──────────┼──────────────────────────────────────────────────────────────┘
           │ SQL
           ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                                  │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    PostgreSQL Database                           │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │   │
│  │  │borrowers│ │  loans  │ │collectns│ │  staff  │ │audit_log│   │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Frontend | React | 18.x | UI Framework |
| Frontend | TypeScript | 5.x | Type Safety |
| Frontend | Vite | 5.x | Build Tool |
| Frontend | Tailwind CSS | 3.x | Styling |
| Frontend | shadcn/ui | - | Component Library |
| Frontend | React Router | 6.x | Routing |
| Frontend | Axios | 1.x | HTTP Client |
| Backend | Node.js | 20.x | Runtime |
| Backend | Express.js | 4.x | Web Framework |
| Backend | pg | 8.x | PostgreSQL Client |
| Database | PostgreSQL | 13+ | RDBMS |
| Container | Docker | - | Deployment |

---

## 4. Project Structure

```
Balaji1-T/
├── backend/                      # Backend source code
│   ├── index.js                  # Express server entry point
│   ├── db.js                     # Database connection pool
│   ├── routes.js                 # Main API routes (2289 lines)
│   ├── middleware.js             # Express middleware
│   ├── routes/
│   │   └── users.js              # User management routes
│   ├── security/
│   │   └── index.js              # RBAC security module
│   └── utils/
│       ├── audit.js              # Audit logging utilities
│       ├── responses.js          # Standardized API responses
│       ├── validation.js         # Input validation
│       └── rbac.js               # Role-based access control
│
├── frontend/                     # Frontend source code (alias: @/)
│   ├── App.tsx                   # Main React component
│   ├── main.tsx                  # React entry point
│   ├── index.css                 # Global styles
│   ├── components/               # Reusable UI components
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── layout/               # Layout components
│   │   ├── dashboard/            # Dashboard widgets
│   │   └── common/               # Shared components
│   ├── pages/                    # Route pages
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   ├── Borrowers.tsx
│   │   ├── Loans.tsx
│   │   ├── Collections.tsx
│   │   ├── Staff.tsx
│   │   └── ... (20+ pages)
│   ├── contexts/                 # React contexts
│   │   ├── AuthContext.tsx       # Authentication state
│   │   └── DataContext.tsx       # Application data state
│   ├── lib/
│   │   ├── api.ts                # API client (Axios)
│   │   └── utils.ts              # Utility functions
│   └── types/
│       └── index.ts              # TypeScript type definitions
│
├── public/                       # Static assets
├── init.sql                      # Database schema & seed data
├── docker-compose.yml            # Docker orchestration
├── Dockerfile                    # Container build
├── nginx.conf                    # Nginx configuration
├── startup.sh                    # Container startup script
├── package.json                  # Node.js dependencies
├── vite.config.ts                # Vite configuration
└── tsconfig.json                 # TypeScript configuration
```

---

## 5. Database Schema

### Overview

**Total Tables: 7**

| Table | Purpose | Records (Limit) |
|-------|---------|-----------------|
| `borrowers` | Customer data | 10,000 |
| `loan_types` | Loan product configurations | 1,000 |
| `staff` | System users | 1,000 |
| `repayment_methods` | Payment mode configurations | 100 |
| `loans` | Active/closed loans | 100,000 |
| `collections` | Payment records | 10,000,000 |
| `audit_logs` | Activity trail | Unlimited |

### Table: `borrowers`

```sql
CREATE TABLE borrowers (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE,                    -- Auto: BR0001, BR0002...
    full_name VARCHAR(255) NOT NULL,
    display_name VARCHAR(100),
    father_name VARCHAR(255),
    borrower_type VARCHAR(20) DEFAULT 'individual', -- individual | company
    gender VARCHAR(10),                          -- male | female | other
    phone VARCHAR(15) UNIQUE NOT NULL,
    landline VARCHAR(15),
    email VARCHAR(255),
    govt_id VARCHAR(50),                         -- Aadhaar
    pan VARCHAR(20),
    gst_number VARCHAR(20),
    primary_contact_name VARCHAR(255),           -- For company
    primary_contact_govt_id VARCHAR(50),
    primary_contact_pan VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pin_code VARCHAR(10),
    status VARCHAR(20) DEFAULT 'active',         -- active | inactive
    status_remarks TEXT,
    status_date TIMESTAMP,
    fore_closure_status VARCHAR(20) DEFAULT 'active', -- active | deceased | missing | absconded | defaulted
    fore_closure_remarks TEXT,
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auto-generate code trigger
CREATE TRIGGER set_borrower_code 
    BEFORE INSERT ON borrowers
    FOR EACH ROW EXECUTE FUNCTION generate_borrower_code();
```

### Table: `loan_types`

```sql
CREATE TABLE loan_types (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE,                    -- Auto: LT001, LT002...
    name VARCHAR(100) NOT NULL,
    description TEXT,
    borrower_type VARCHAR(20) DEFAULT 'individual',
    interest_rate DECIMAL(5,2) NOT NULL,        -- Annual %
    min_amount DECIMAL(15,2) NOT NULL,
    max_amount DECIMAL(15,2) NOT NULL,
    min_tenure INTEGER NOT NULL,                -- Months
    max_tenure INTEGER NOT NULL,
    repayment_frequency VARCHAR(20) DEFAULT 'monthly', -- daily | weekly | monthly
    processing_fee DECIMAL(5,2) DEFAULT 0,      -- % of principal
    late_payment_penalty DECIMAL(5,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_deleted BOOLEAN DEFAULT false,           -- Soft delete
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `staff`

```sql
CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    employee_code VARCHAR(20) UNIQUE,           -- Auto: EMP001, EMP002...
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,        -- ⚠️ Currently plain text
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,                  -- admin | manager | staff
    phone VARCHAR(15) UNIQUE NOT NULL,
    landline VARCHAR(15),
    email VARCHAR(255),
    city VARCHAR(100),
    address TEXT,
    joining_date DATE,
    status VARCHAR(20) DEFAULT 'active',        -- active | inactive
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `repayment_methods`

```sql
CREATE TABLE repayment_methods (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE,                    -- Auto: RM001, RM002...
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL,                  -- cash | upi | bank_transfer | cheque
    receiving_bank VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),
    branch_location VARCHAR(255),
    expected_realization_days INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `loans`

```sql
CREATE TABLE loans (
    id SERIAL PRIMARY KEY,
    loan_number VARCHAR(20) UNIQUE,             -- Auto: LN00001, LN00002...
    borrower_id INTEGER REFERENCES borrowers(id),
    borrower_name VARCHAR(255),                 -- Denormalized
    loan_type_id INTEGER REFERENCES loan_types(id),
    loan_type_code VARCHAR(20),                 -- Denormalized
    loan_type_name VARCHAR(100),                -- Denormalized
    principal_amount DECIMAL(15,2) NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL,
    tenure INTEGER NOT NULL,                    -- Months
    repayment_frequency VARCHAR(20),
    emi_amount DECIMAL(15,2) NOT NULL,
    total_interest DECIMAL(15,2),
    total_amount DECIMAL(15,2),                 -- Principal + Interest
    processing_fee DECIMAL(15,2),
    net_disbursed DECIMAL(15,2),                -- Principal - Processing Fee
    disbursement_date DATE,
    start_date DATE,
    end_date DATE,
    status VARCHAR(20) DEFAULT 'active',        -- active | closed | overdue | defaulted | unrecoverable
    total_paid DECIMAL(15,2) DEFAULT 0,
    remaining_balance DECIMAL(15,2),
    foreclosure_type VARCHAR(20),               -- voluntary | involuntary | deceased | full_payment
    foreclosure_date DATE,
    foreclosure_remarks TEXT,
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `collections`

```sql
CREATE TABLE collections (
    id SERIAL PRIMARY KEY,
    collection_number VARCHAR(20) UNIQUE,       -- Auto: CL00000001, CL00000002...
    loan_id INTEGER REFERENCES loans(id),
    loan_number VARCHAR(20),                    -- Denormalized
    borrower_id INTEGER REFERENCES borrowers(id),
    borrower_name VARCHAR(255),                 -- Denormalized
    borrower_phone VARCHAR(15),                 -- Denormalized
    collection_date DATE NOT NULL,
    pay_date DATE,                              -- Expected payment date
    installment_number INTEGER,
    expected_amount DECIMAL(15,2),
    collected_amount DECIMAL(15,2) NOT NULL,
    balance_amount DECIMAL(15,2),
    payment_mode VARCHAR(20),                   -- cash | upi | bank_transfer | cheque
    repayment_method_id INTEGER REFERENCES repayment_methods(id),
    transaction_id VARCHAR(100),                -- UPI/Bank reference
    realization_date DATE,                      -- When money is realized
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `audit_logs`

```sql
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    user_name VARCHAR(255),
    user_role VARCHAR(50),
    action VARCHAR(50) NOT NULL,                -- CREATE | UPDATE | DELETE | LOGIN | LOGOUT
    entity_type VARCHAR(50),                    -- borrower | loan | collection | staff | loan_type
    entity_id INTEGER,
    entity_name VARCHAR(255),
    old_values JSONB,
    new_values JSONB,
    changes JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    request_method VARCHAR(10),
    request_path VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
```

### Entity Relationship Diagram

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│  BORROWERS  │────────▶│    LOANS    │────────▶│ COLLECTIONS │
│             │   1:N   │             │   1:N   │             │
│ id (PK)     │         │ borrower_id │         │ loan_id     │
│ code        │         │ loan_type_id│         │ borrower_id │
│ full_name   │         │ status      │         │ amount      │
└─────────────┘         └──────┬──────┘         └──────┬──────┘
                               │                       │
                               │ N:1                   │ N:1
                               ▼                       ▼
                        ┌─────────────┐         ┌──────────────────┐
                        │ LOAN_TYPES  │         │ REPAYMENT_METHODS│
                        │             │         │                  │
                        │ id (PK)     │         │ id (PK)          │
                        │ name        │         │ name             │
                        │ interest    │         │ type             │
                        └─────────────┘         └──────────────────┘
                        
┌─────────────┐         ┌─────────────┐
│    STAFF    │────────▶│ AUDIT_LOGS  │
│             │   1:N   │             │
│ id (PK)     │         │ user_id     │
│ username    │         │ action      │
│ role        │         │ entity_type │
└─────────────┘         └─────────────┘
```

---

## 6. API Reference

### Base URL
```
Development: http://localhost:3000/api
Production:  http://<host>/api
```

### Standard Response Format

**Success Response:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "code": "ERROR_CODE",
    "details": "Additional details"
  }
}
```

### API Endpoints Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/health` | Health check | No |
| **BORROWERS** ||||
| GET | `/borrowers` | List all borrowers | Yes |
| POST | `/borrowers` | Create borrower | Yes |
| PUT | `/borrowers/:id` | Update borrower | Yes |
| DELETE | `/borrowers/:id` | Delete borrower | Yes |
| **LOAN TYPES** ||||
| GET | `/loan-types` | List loan types | Yes |
| POST | `/loan-types` | Create loan type | Yes |
| PUT | `/loan-types/:id` | Update loan type | Yes |
| DELETE | `/loan-types/:id` | Soft delete loan type | Yes |
| **LOANS** ||||
| GET | `/loans` | List all loans | Yes |
| POST | `/loans` | Create loan | Yes |
| PUT | `/loans/:id` | Update loan | Yes |
| **COLLECTIONS** ||||
| GET | `/collections` | List all collections | Yes |
| POST | `/collections` | Record collection | Yes |
| PUT | `/collections/:id` | Update collection | Yes |
| **STAFF** ||||
| GET | `/staff` | List all staff | Yes |
| POST | `/staff` | Create staff | Admin |
| PUT | `/staff/:id` | Update staff | Admin |
| DELETE | `/staff/:id` | Delete staff | Admin |
| POST | `/staff/:id/reset-password` | Reset password | Admin |
| **REPAYMENT METHODS** ||||
| GET | `/repayment-methods` | List methods | Yes |
| POST | `/repayment-methods` | Create method | Yes |
| PUT | `/repayment-methods/:id` | Update method | Yes |
| **STATISTICS** ||||
| GET | `/stats` | Dashboard statistics | Yes |
| **AUDIT LOGS** ||||
| GET | `/audit-logs` | List audit logs | Admin |
| GET | `/audit-logs/summary/stats` | Audit statistics | Admin |
| GET | `/audit-logs/recent/activity` | Recent activity | Yes |
| GET | `/audit-logs/:entityType/:entityId` | Entity history | Yes |
| GET | `/audit-logs/export/csv` | Export to CSV | Admin |
| **AUTHENTICATION** ||||
| POST | `/auth/login` | User login | No |
| PUT | `/auth/change-password` | Change password | Yes |
| GET | `/auth/me` | Current user info | Yes |

**Total Endpoints: 30+**

---

### Detailed Endpoint Documentation

#### POST `/borrowers`

**Request:**
```json
{
  "fullName": "Rajesh Kumar",
  "displayName": "Rajesh",
  "fatherName": "Suresh Kumar",
  "borrowerType": "individual",
  "gender": "male",
  "phone": "9876543210",
  "landline": "04412345678",
  "email": "rajesh@email.com",
  "govtId": "1234-5678-9012",
  "pan": "ABCDE1234F",
  "address": "123 Main Street",
  "city": "Chennai",
  "state": "Tamil Nadu",
  "pinCode": "600001"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Borrower created successfully",
  "data": {
    "id": "1",
    "code": "BR0001",
    "fullName": "Rajesh Kumar",
    "displayName": "Rajesh",
    "phone": "9876543210",
    "status": "active",
    "foreClosureStatus": "active",
    "createdAt": "2025-12-27T10:00:00.000Z"
  }
}
```

#### POST `/loans`

**Request:**
```json
{
  "borrowerId": "1",
  "borrowerName": "Rajesh Kumar",
  "loanTypeId": "1",
  "loanTypeName": "Personal Loan",
  "principalAmount": 100000,
  "interestRate": 12.5,
  "tenure": 12,
  "repaymentFrequency": "monthly",
  "emiAmount": 8932.50,
  "totalInterest": 7190,
  "totalAmount": 107190,
  "processingFee": 1500,
  "netDisbursed": 98500,
  "disbursementDate": "2025-12-27",
  "startDate": "2025-01-01",
  "endDate": "2025-12-31",
  "status": "active"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Loan created successfully",
  "data": {
    "id": "1",
    "loanNumber": "LN00001",
    "borrowerId": "1",
    "borrowerName": "Rajesh Kumar",
    "principalAmount": 100000,
    "emiAmount": 8932.50,
    "totalPaid": 0,
    "remainingBalance": 107190,
    "status": "active"
  }
}
```

#### POST `/collections`

**Request:**
```json
{
  "loanId": "1",
  "loanNumber": "LN00001",
  "borrowerId": "1",
  "borrowerName": "Rajesh Kumar",
  "borrowerPhone": "9876543210",
  "collectionDate": "2025-01-15",
  "payDate": "2025-01-01",
  "installmentNumber": 1,
  "expectedAmount": 8932.50,
  "collectedAmount": 8932.50,
  "balanceAmount": 0,
  "paymentMode": "upi",
  "repaymentMethodId": "2",
  "transactionId": "UPI123456789",
  "realizationDate": "2025-01-15",
  "remarks": "First EMI collected"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Collection recorded successfully",
  "data": {
    "id": "1",
    "collectionNumber": "CL00000001",
    "loanId": "1",
    "collectedAmount": 8932.50,
    "paymentMode": "upi",
    "transactionId": "UPI123456789"
  }
}
```

#### GET `/stats`

**Response:**
```json
{
  "success": true,
  "message": "Dashboard statistics retrieved successfully",
  "data": {
    "totalBorrowers": 150,
    "activeLoans": 89,
    "totalDisbursed": 15000000,
    "totalCollected": 8500000,
    "todayCollection": 125000,
    "overdueAmount": 450000,
    "unrecoverableAmount": 200000,
    "unrecoverableLoans": 3,
    "collectionRate": 56.67,
    "pendingInstallments": 234,
    "unrealizedAmount": 75000
  }
}
```

#### POST `/auth/login`

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "1",
    "employeeCode": "EMP001",
    "username": "admin",
    "fullName": "System Administrator",
    "role": "admin",
    "email": "admin@smartfinance.com",
    "phone": "9876543210"
  }
}
```

---

## 7. Data Flow & Execution

### Application Startup Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        STARTUP SEQUENCE                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. Load Environment Variables (.env)                            │
│    - PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD      │
│    - CORS_ORIGIN, NODE_ENV                                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Initialize Database Pool (backend/db.js)                     │
│    - Create pg Pool with connection parameters                   │
│    - Set max connections: 20                                     │
│    - Set idle timeout: 30000ms                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Initialize Security Module (backend/security/index.js)       │
│    - Validate RBAC configuration                                 │
│    - Load permissions and roles                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Configure Express App (backend/index.js)                     │
│    - Apply CORS middleware                                       │
│    - Apply JSON body parser                                      │
│    - Apply request logging                                       │
│    - Apply caching (5s TTL)                                      │
│    - Mount routes at /api                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. Start HTTP Server                                             │
│    - Listen on PORT (default: 3000)                              │
│    - Log startup message                                         │
└─────────────────────────────────────────────────────────────────┘
```

### Request Processing Flow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                           REQUEST FLOW                                    │
└──────────────────────────────────────────────────────────────────────────┘

   Client Request
        │
        ▼
┌───────────────────┐
│    CORS Check     │  ──▶ Reject if origin not allowed
│   (middleware)    │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│   JSON Parsing    │  ──▶ Parse request body
│   (middleware)    │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  Request Logger   │  ──▶ Log method, URL, headers, body
│   (middleware)    │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│   Cache Check     │  ──▶ Return cached response if available (GET only)
│   (middleware)    │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  Route Handler    │  ──▶ Process business logic
│  (routes.js)      │
└─────────┬─────────┘
          │
          ├──▶ Validate Input (utils/validation.js)
          │
          ├──▶ Check Authorization (utils/rbac.js)
          │
          ├──▶ Execute Database Query (db.js pool)
          │
          ├──▶ Log Audit Trail (utils/audit.js)
          │
          ▼
┌───────────────────┐
│ Format Response   │  ──▶ Standardize output format
│(utils/responses.js│
└─────────┬─────────┘
          │
          ▼
     JSON Response
```

### Collection Recording Flow (Transaction Example)

```
POST /collections
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. BEGIN Transaction                                             │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Validate collection data                                      │
│    - loan_id required                                            │
│    - collection_date required                                    │
│    - collected_amount required                                   │
│    - payment_mode required                                       │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. INSERT into collections table                                 │
│    - Auto-generate collection_number (CL########)               │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. UPDATE loans table                                            │
│    - Add collected_amount to total_paid                         │
│    - Subtract from remaining_balance                             │
│    - If remaining_balance <= 0, set status = 'closed'           │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. COMMIT Transaction                                            │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. LOG to audit_logs                                             │
│    - action: CREATE                                              │
│    - entity_type: collection                                     │
│    - new_values: collection data                                 │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
    Return 201 Response
```

### Borrower Status Cascade Flow

```
PUT /borrowers/:id { foreClosureStatus: 'deceased' }
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. Update borrower.fore_closure_status = 'deceased'             │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Find all active loans for this borrower                      │
│    SELECT * FROM loans WHERE borrower_id = ? AND status = ?     │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. For each active loan:                                         │
│    - Set loan.status = 'unrecoverable'                          │
│    - Set loan.foreclosure_type = 'deceased'                     │
│    - Set loan.foreclosure_date = current date                   │
│    - Log audit for each loan update                             │
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Log audit for borrower update                                 │
│    - Include cascade info in notes                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. Frontend-Backend Contract

### Request Headers

All authenticated requests must include:

```javascript
{
  "Content-Type": "application/json",
  "X-User-Id": "1",           // Current user ID
  "X-User-Name": "Admin",     // Current user name (for audit)
  "X-User-Role": "admin"      // Current user role
}
```

### Frontend API Client (frontend/lib/api.ts)

```typescript
// Axios instance configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor adds auth headers
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('microfinance_user') || '{}');
  if (user.id) {
    config.headers['X-User-Id'] = user.id;
    config.headers['X-User-Name'] = user.fullName;
    config.headers['X-User-Role'] = user.role;
  }
  return config;
});
```

### TypeScript Interfaces (frontend/types/index.ts)

```typescript
interface Borrower {
  id: string;
  code: string;
  fullName: string;
  displayName: string;
  borrowerType: 'individual' | 'company';
  gender: 'male' | 'female' | 'other';
  phone: string;
  email?: string;
  govtId: string;
  pan: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  status: 'active' | 'inactive';
  foreClosureStatus: 'active' | 'deceased' | 'missing' | 'absconded' | 'defaulted';
  createdAt: Date;
}

interface Loan {
  id: string;
  loanNumber: string;
  borrowerId: string;
  borrowerName: string;
  loanTypeId: string;
  principalAmount: number;
  interestRate: number;
  tenure: number;
  emiAmount: number;
  totalAmount: number;
  totalPaid: number;
  remainingBalance: number;
  status: 'active' | 'closed' | 'overdue' | 'defaulted' | 'unrecoverable';
  disbursementDate: Date;
}

interface Collection {
  id: string;
  collectionNumber: string;
  loanId: string;
  borrowerId: string;
  collectedAmount: number;
  paymentMode: 'cash' | 'upi' | 'bank_transfer' | 'cheque';
  transactionId?: string;
  collectionDate: Date;
}
```

### Data Context (frontend/contexts/DataContext.tsx)

```typescript
interface DataContextType {
  // Data arrays
  borrowers: Borrower[];
  loans: Loan[];
  collections: Collection[];
  staff: Staff[];
  loanTypes: LoanType[];
  repaymentMethods: RepaymentMethod[];
  
  // CRUD operations
  addBorrower: (data: Partial<Borrower>) => Promise<Borrower>;
  updateBorrower: (id: string, data: Partial<Borrower>) => Promise<Borrower>;
  deleteBorrower: (id: string) => Promise<void>;
  
  addLoan: (data: Partial<Loan>) => Promise<Loan>;
  updateLoan: (id: string, data: Partial<Loan>) => Promise<Loan>;
  
  addCollection: (data: Partial<Collection>) => Promise<Collection>;
  
  // Calculations
  calculateEMI: (principal: number, rate: number, tenure: number) => number;
  
  // Statistics
  getStats: () => DashboardStats;
  
  // Utilities
  refreshData: () => Promise<void>;
  loading: boolean;
}
```

---

## 9. Authentication & Security

### Current Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    LOGIN FLOW (Current)                          │
└─────────────────────────────────────────────────────────────────┘

     User enters credentials
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ POST /auth/login { username, password }                          │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ Backend: Query staff table by username                           │
│ ⚠️ Compare password as plain text (needs bcrypt)                │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ Return user object (id, name, role, etc.)                        │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ Frontend: Store user in localStorage                             │
│ ⚠️ Should use JWT + httpOnly cookies                            │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ Subsequent requests include X-User-Id header                     │
│ ⚠️ Easily spoofed - needs JWT verification                      │
└─────────────────────────────────────────────────────────────────┘
```

### Role-Based Access Control

**Roles Hierarchy:**
```
ADMIN (level 3)
   └── Full access to all features
   └── User management
   └── Audit log export
   
MANAGER (level 2)
   └── All borrower/loan/collection operations
   └── Configuration management
   └── View audit logs
   
STAFF (level 1)
   └── Create/view borrowers and loans
   └── Record collections
   └── View reports
```

**Permission Matrix:**

| Permission | Admin | Manager | Staff |
|------------|-------|---------|-------|
| user:create | ✅ | ❌ | ❌ |
| user:read | ✅ | ✅ | ✅ (self) |
| user:update | ✅ | ❌ | ❌ |
| user:delete | ✅ | ❌ | ❌ |
| borrower:create | ✅ | ✅ | ✅ |
| borrower:read | ✅ | ✅ | ✅ |
| borrower:update | ✅ | ✅ | ✅ |
| borrower:delete | ✅ | ✅ | ❌ |
| loan:create | ✅ | ✅ | ✅ |
| loan:read | ✅ | ✅ | ✅ |
| loan:foreclose | ✅ | ✅ | ❌ |
| collection:create | ✅ | ✅ | ✅ |
| audit:view | ✅ | ✅ | ❌ |
| audit:export | ✅ | ❌ | ❌ |

---

## 10. Extending the Application

### Adding a New Entity

**Example: Adding a "Guarantor" entity**

#### Step 1: Database Schema

```sql
-- Add to init.sql
CREATE TABLE guarantors (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE,
    borrower_id INTEGER REFERENCES borrowers(id),
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    relationship VARCHAR(50),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION generate_guarantor_code()
RETURNS TRIGGER AS $$
BEGIN
    NEW.code := 'GR' || LPAD(NEXTVAL('guarantor_code_seq')::TEXT, 4, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE guarantor_code_seq START 1;
CREATE TRIGGER set_guarantor_code 
    BEFORE INSERT ON guarantors
    FOR EACH ROW EXECUTE FUNCTION generate_guarantor_code();
```

#### Step 2: TypeScript Types

```typescript
// frontend/types/index.ts
export interface Guarantor {
  id: string;
  code: string;
  borrowerId: string;
  fullName: string;
  phone: string;
  relationship: string;
  address: string;
  createdAt: Date;
}
```

#### Step 3: Backend Routes

```javascript
// backend/routes.js

// GET /guarantors
router.get('/guarantors', async (req, res) => {
  const result = await pool.query('SELECT * FROM guarantors ORDER BY created_at DESC');
  return sendResponse(res, successResponse(result.rows, 'Guarantors retrieved'));
});

// POST /guarantors
router.post('/guarantors', async (req, res) => {
  const { borrowerId, fullName, phone, relationship, address } = req.body;
  
  const result = await pool.query(
    `INSERT INTO guarantors (borrower_id, full_name, phone, relationship, address)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [borrowerId, fullName, phone, relationship, address]
  );
  
  await logAudit({
    req,
    action: AuditActions.CREATE,
    entityType: 'guarantor',
    entityId: result.rows[0].id,
    newValues: result.rows[0]
  });
  
  return sendResponse(res, { ...successResponse(result.rows[0]), statusCode: 201 });
});
```

#### Step 4: Frontend API

```typescript
// frontend/lib/api.ts
export const guarantorsApi = {
  getAll: () => api.get('/guarantors'),
  create: (data: Partial<Guarantor>) => api.post('/guarantors', data),
  update: (id: string, data: Partial<Guarantor>) => api.put(`/guarantors/${id}`, data),
  delete: (id: string) => api.delete(`/guarantors/${id}`)
};
```

#### Step 5: Add to DataContext

```typescript
// frontend/contexts/DataContext.tsx
const [guarantors, setGuarantors] = useState<Guarantor[]>([]);

const fetchGuarantors = async () => {
  const response = await guarantorsApi.getAll();
  setGuarantors(response.data.data);
};

const addGuarantor = async (data: Partial<Guarantor>) => {
  const response = await guarantorsApi.create(data);
  setGuarantors(prev => [response.data.data, ...prev]);
  return response.data.data;
};
```

### Adding a New Report

```typescript
// frontend/pages/reports/GuarantorReport.tsx
export default function GuarantorReport() {
  const { borrowers, guarantors } = useData();
  
  // Join guarantors with borrower names
  const reportData = guarantors.map(g => ({
    ...g,
    borrowerName: borrowers.find(b => b.id === g.borrowerId)?.fullName
  }));
  
  return (
    <DataTable
      data={reportData}
      columns={[
        { key: 'code', header: 'Code' },
        { key: 'fullName', header: 'Guarantor Name' },
        { key: 'borrowerName', header: 'Borrower' },
        { key: 'phone', header: 'Phone' }
      ]}
    />
  );
}
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | 3000 |
| `VITE_API_URL` | Frontend API base URL | http://localhost:3000/api |
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | microfinance_db |
| `DB_USER` | Database user | microfinance |
| `DB_PASSWORD` | Database password | - |
| `CORS_ORIGIN` | Allowed CORS origins | * |
| `NODE_ENV` | Environment | development |

---

## Appendix A: EMI Calculation Formula

The application uses the **Reducing Balance Method** for EMI calculation:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)

Where:
  P = Principal Amount
  r = Monthly Interest Rate (Annual Rate / 12 / 100)
  n = Tenure in Months
```

**Implementation (frontend/contexts/DataContext.tsx):**

```typescript
const calculateEMI = (principal: number, annualRate: number, tenure: number): number => {
  const monthlyRate = annualRate / 100 / 12;
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenure) 
              / (Math.pow(1 + monthlyRate, tenure) - 1);
  return Math.round(emi * 100) / 100;
};
```

---

## Appendix B: Docker Deployment

### Build and Run

```bash
# Build the image
docker build -t smart-small-finance .

# Run with docker-compose
docker-compose up -d

# Access the application
# Frontend: http://localhost:8080
# API: http://localhost:8080/api
```

### Container Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     DOCKER CONTAINER                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    NGINX (:80)                       │   │
│  │                                                       │   │
│  │  /          → Static Files (dist/)                   │   │
│  │  /api/*     → Proxy to Node.js (:3000)              │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                  │
│                           ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                 NODE.JS (:3000)                      │   │
│  │                  Express Backend                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                  │
│                           ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │               POSTGRESQL (:5432)                     │   │
│  │                 Database Server                       │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

*Document maintained by Engineering Team*  
*For questions: Refer to bugs.md for known issues*

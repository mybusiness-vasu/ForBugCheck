# 🔐 Security Documentation

## Overview

This folder contains comprehensive documentation for the Microfinance Application's security system. The security architecture implements a **strict, explicit, and auditable permission taxonomy** that ensures proper access control across all system functions.

## Document Structure

```
docs/security/
├── README.md                          # This file - start here
├── 01-architecture-overview.md        # High-level security architecture
├── 02-permission-catalog.md           # Complete list of all permissions
├── 03-role-definitions.md             # Detailed role descriptions
├── 04-api-endpoint-mapping.md         # Which permissions protect which APIs
├── 05-ui-component-mapping.md         # UI visibility rules
├── 06-implementation-guide.md         # How to use the security module
├── 07-testing-guide.md                # Security testing procedures
└── 08-quick-reference.md              # Cheat sheet for developers
```

## Quick Links

| Document | Description | Audience |
|----------|-------------|----------|
| [Architecture Overview](01-architecture-overview.md) | How the security system works | Everyone |
| [Permission Catalog](02-permission-catalog.md) | All 55 permissions explained | Admins, Developers |
| [Role Definitions](03-role-definitions.md) | What each role can do | Admins, Managers |
| [API Endpoint Mapping](04-api-endpoint-mapping.md) | API protection rules | Developers |
| [UI Component Mapping](05-ui-component-mapping.md) | Frontend visibility rules | Frontend Developers |
| [Implementation Guide](06-implementation-guide.md) | Code examples | Developers |
| [Testing Guide](07-testing-guide.md) | How to test security | QA, Developers |
| [Quick Reference](08-quick-reference.md) | One-page cheat sheet | Everyone |

## Key Concepts

### Permission Format
All permissions follow the format: `<domain>.<resource>.<action>`

Example: `loan.application.approve`
- **Domain**: `loan` (the business area)
- **Resource**: `application` (what you're acting on)
- **Action**: `approve` (what you're doing)

### Three User Roles

| Role | Description | Permission Count |
|------|-------------|------------------|
| **Admin** | Full system access including user management | 55 permissions |
| **Manager** | Operations management, no user admin | ~40 permissions |
| **Staff** | Day-to-day operations, limited access | ~20 permissions |

### Security Principles

1. **Fail-Closed**: If a permission isn't explicitly granted, access is DENIED
2. **Explicit Enumeration**: No wildcards or inherited permissions
3. **Audit Everything**: High-risk operations are logged
4. **Defense in Depth**: Both frontend and backend validate permissions

## Getting Started

1. **For Admins**: Read [Role Definitions](03-role-definitions.md) to understand what each role can do
2. **For Developers**: Start with [Implementation Guide](06-implementation-guide.md)
3. **For Everyone**: Check the [Quick Reference](08-quick-reference.md) for a one-page overview

---

*Last Updated: December 24, 2025*
*Security Level: CRITICAL*

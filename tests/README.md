# 🧪 Test Suite Documentation

## Directory Structure

```
tests/
├── backend/                    # Backend (API/Server) Tests
│   ├── unit/                   # Unit tests - no server required
│   │   ├── emi-calculator.test.js    # EMI calculation logic tests
│   │   └── validation.test.js        # Input validation tests
│   └── integration/            # Integration tests - requires running server
│       ├── comprehensive-api-tests.js # Full API endpoint tests
│       └── schema-validation.test.js  # Database schema tests
│
├── frontend/                   # Frontend (UI) Tests
│   ├── unit/                   # Component unit tests
│   │   └── (future: component tests)
│   └── integration/            # Frontend integration tests
│       └── (future: page flow tests)
│
└── e2e/                        # End-to-End Tests (Full Stack)
    └── complete-workflows.test.js    # Complete user workflow tests
```

## Running Tests

### All Tests
```bash
npm test
```

### Backend Tests Only
```bash
npm run test:backend           # All backend tests
npm run test:backend:unit      # Only unit tests (no server needed)
npm run test:backend:api       # Only API integration tests (needs server)
```

### Frontend Tests Only
```bash
npm run test:frontend          # All frontend tests
npm run test:frontend:unit     # Only component unit tests
```

### E2E Tests
```bash
npm run test:e2e               # Full workflow tests
```

## Test Categories

### Backend Unit Tests (`tests/backend/unit/`)
- **No server required** - Tests pure JavaScript logic
- Fast execution
- Run these for any calculation/validation changes
- Examples:
  - EMI calculations
  - Input validation rules
  - Date calculations

### Backend Integration Tests (`tests/backend/integration/`)
- **Requires running server** (Docker container or `npm run dev`)
- Tests API endpoints
- Tests database operations
- Run these for any API route changes

### Frontend Unit Tests (`tests/frontend/unit/`)
- **No server required**
- Tests React components in isolation
- Tests hooks and utilities
- Run these for any UI component changes

### Frontend Integration Tests (`tests/frontend/integration/`)
- Tests page-level functionality
- Tests component interactions
- Run these for page flow changes

### E2E Tests (`tests/e2e/`)
- **Requires full stack running**
- Tests complete user workflows
- Tests frontend + backend together
- Run these before releases

## When to Run Which Tests

| Change Type | Tests to Run |
|-------------|--------------|
| EMI/calculation logic | `npm run test:backend:unit` |
| API routes | `npm run test:backend:api` |
| React components | `npm run test:frontend:unit` |
| UI styling only | No tests needed |
| Database schema | `npm run test:backend:api` |
| New feature | `npm run test` (all) |
| Before release | `npm run test` (all) |

## Adding New Tests

### Backend Unit Test
```javascript
// tests/backend/unit/my-feature.test.js
console.log('My Feature Tests');
console.log('================');

function test(name, condition) {
  console.log(condition ? `✅ ${name}` : `❌ ${name}`);
}

test('should do something', myFunction() === expected);
```

### Backend Integration Test
```javascript
// tests/backend/integration/my-api.test.js
const API_BASE = 'http://localhost:8080/api';

async function testMyEndpoint() {
  const response = await fetch(`${API_BASE}/my-endpoint`);
  // assertions...
}
```

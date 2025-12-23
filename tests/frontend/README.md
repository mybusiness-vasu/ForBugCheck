# Frontend Tests

## Overview
Tests for React components, hooks, and UI functionality.

## Structure

```
frontend/
├── unit/                    # Component/hook unit tests
│   └── (add tests here)
│
└── integration/             # Page-level integration tests
    └── (add tests here)
```

## Running

```bash
# All frontend tests
npm run test:frontend

# Unit tests only
npm run test:frontend:unit
```

## Planned Tests

### Unit Tests (to be added)
- Component rendering tests
- Hook behavior tests
- Utility function tests
- Form validation tests

### Integration Tests (to be added)
- Page navigation flows
- Form submission flows
- Data context operations
- Auth flow tests

## Adding Tests

### Component Test Example
```javascript
// tests/frontend/unit/button.test.js
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

test('renders button with text', () => {
  render(<Button>Click me</Button>);
  expect(screen.getByText('Click me')).toBeInTheDocument();
});
```

### Hook Test Example
```javascript
// tests/frontend/unit/use-toast.test.js
import { renderHook, act } from '@testing-library/react';
import { useToast } from '@/hooks/use-toast';

test('shows toast notification', () => {
  const { result } = renderHook(() => useToast());
  act(() => {
    result.current.toast({ title: 'Test' });
  });
  // assertions...
});
```

## Note
Frontend tests require additional setup with testing-library.
Run `npm install -D @testing-library/react @testing-library/jest-dom vitest` to enable.

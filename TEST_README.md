# Test Documentation

This document provides an overview of the testing setup and available tests for the Contact Friends app.

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Structure

Tests are organized alongside the code they test, in `__tests__` directories:

```
app/
├── model/__tests__/
│   ├── frequency.test.ts
│   └── visit.test.ts
├── component/__tests__/
│   ├── AsyncComponent.test.tsx
│   └── ErrorBoundary.test.tsx
├── component/friends-list/__tests__/
│   └── FriendsList.test.tsx
└── (drawer)/screen/main/(tabs)/__tests__/
    ├── late.test.tsx
    └── list30.test.tsx
```

## Test Coverage

### Model/Utility Functions ✅
- **frequency.test.ts**: Tests for date and frequency utilities
  - `lastSeen()`: Calculates days since last contact
  - `maxDate()`: Returns the latest of two dates
  - Frequency constants and labels

- **visit.test.ts**: Tests for visit utilities
  - `latestVisitDate()`: Finds the most recent visit date

### Components ✅
- **AsyncComponent.test.tsx**: Tests loading, error, and success states
- **ErrorBoundary.test.tsx**: Tests error catching and recovery
- **FriendsList.test.tsx**: Tests friend list rendering, filtering, and interactions

### Screens ✅
- **late.test.tsx**: Tests the "late" tab screen
- **list30.test.tsx**: Tests the "30 days" tab screen

## Mocked Dependencies

The following external dependencies are mocked globally in `jest.setup.js`:

- **expo-router**: Navigation functions
- **react-native-toast-message**: Toast notifications
- **Supabase**: Database client
- **expo-image-picker**: Image selection
- **expo-image-manipulator**: Image processing
- **expo-local-authentication**: Biometric auth
- **react-native-gesture-handler**: Gestures

## Writing New Tests

### Component Tests

```typescript
import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { MyComponent } from "../MyComponent";

describe("MyComponent", () => {
  it("should render correctly", () => {
    const { getByText } = render(<MyComponent />);
    expect(getByText("Expected Text")).toBeTruthy();
  });

  it("should handle user interaction", () => {
    const onPress = jest.fn();
    const { getByText } = render(<MyComponent onPress={onPress} />);

    fireEvent.press(getByText("Button"));
    expect(onPress).toHaveBeenCalled();
  });
});
```

### Hook Tests

```typescript
import { renderHook, waitFor } from "@testing-library/react-native";
import { useMyHook } from "../useMyHook";

describe("useMyHook", () => {
  it("should return expected values", async () => {
    const { result } = renderHook(() => useMyHook());

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });
  });
});
```

### Store Tests

```typescript
import { createStore } from "../store";

describe("Store", () => {
  let store;

  beforeEach(() => {
    store = createStore();
  });

  it("should update state", () => {
    store.getState().setSomeValue("test");
    expect(store.getState().someValue).toBe("test");
  });
});
```

## Test Best Practices

1. **Isolation**: Each test should be independent and not rely on other tests
2. **Clear Names**: Test names should clearly describe what they test
3. **Arrange-Act-Assert**: Structure tests with setup, execution, and verification
4. **Mock External Dependencies**: Mock API calls, navigation, and third-party libraries
5. **Test User Behavior**: Focus on testing what users see and do, not implementation details
6. **Coverage Goals**: Aim for >80% coverage on critical business logic

## Continuous Integration

Tests are run automatically on:
- Pull requests
- Commits to main branch
- Before deployment

## Debugging Tests

To debug a specific test:

```bash
# Run a single test file
npm test -- frequency.test.ts

# Run tests matching a pattern
npm test -- --testNamePattern="lastSeen"

# Run with verbose output
npm test -- --verbose
```

## Known Issues

- React Native gesture-handler components may need additional mocking for full interaction testing
- Supabase real-time subscriptions are mocked and don't test actual subscription behavior
- Image picker tests don't test actual camera/gallery integration

## Future Test Coverage

Areas that could use additional tests:
- [ ] FriendRow component (interactions, loading states)
- [ ] Edit screen (form validation, image upload)
- [ ] Store slices (full CRUD operations)
- [ ] Custom hooks (useFriendsData, useVisitsData)
- [ ] Context providers (Session, Auth)
- [ ] Integration tests (full user flows)
- [ ] E2E tests with Detox or Maestro

import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { ErrorBoundary } from "../ErrorBoundary";
import { Text } from "react-native";

// Component that throws an error
const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error("Test error");
  }
  return <Text>No Error</Text>;
};

describe("ErrorBoundary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render children when no error", () => {
    const { getByText } = render(
      <ErrorBoundary>
        <Text>Test Content</Text>
      </ErrorBoundary>
    );

    expect(getByText("Test Content")).toBeTruthy();
  });

  it("should catch and display error", () => {
    const { getByText } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(getByText(/Oops! Something went wrong/)).toBeTruthy();
    expect(getByText(/Test error/)).toBeTruthy();
  });

  it("should show Try Again button when error occurs", () => {
    const { getByText } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(getByText("Try Again")).toBeTruthy();
  });

  it("should reset error state when Try Again is pressed", () => {
    let shouldThrow = true;

    const TestComponent = () => <ThrowError shouldThrow={shouldThrow} />;

    const { getByText, rerender } = render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>
    );

    expect(getByText(/Oops! Something went wrong/)).toBeTruthy();

    const tryAgainButton = getByText("Try Again");

    // Change state before pressing button
    shouldThrow = false;
    fireEvent.press(tryAgainButton);

    // After reset, re-render
    rerender(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>
    );

    expect(getByText("No Error")).toBeTruthy();
  });
});

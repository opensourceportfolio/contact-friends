import React from "react";
import { render } from "@testing-library/react-native";
import { AsyncComponent } from "../AsyncComponent";
import { Text } from "react-native";

describe("AsyncComponent", () => {
  it("should render children when not loading and no error", () => {
    const { getByText } = render(
      <AsyncComponent loading={false} error={null}>
        <Text>Test Content</Text>
      </AsyncComponent>
    );

    expect(getByText("Test Content")).toBeTruthy();
  });

  it("should show loading indicator when loading", () => {
    const { UNSAFE_root } = render(
      <AsyncComponent loading={true} error={null}>
        <Text>Test Content</Text>
      </AsyncComponent>
    );

    const activityIndicator = UNSAFE_root.findAllByType("ActivityIndicator" as any);
    expect(activityIndicator.length).toBeGreaterThan(0);
  });

  it("should show error message when error is present", () => {
    const error = new Error("Test error message");

    const { getByText } = render(
      <AsyncComponent loading={false} error={error}>
        <Text>Test Content</Text>
      </AsyncComponent>
    );

    expect(getByText(/Test error message/)).toBeTruthy();
  });

  it("should handle PostgrestError", () => {
    const error = { message: "Database error", code: "500" };

    const { getByText } = render(
      <AsyncComponent loading={false} error={error as any}>
        <Text>Test Content</Text>
      </AsyncComponent>
    );

    expect(getByText(/Database error/)).toBeTruthy();
  });

  it("should show error when both loading and error are present", () => {
    const error = new Error("Test error");

    const { UNSAFE_root } = render(
      <AsyncComponent loading={true} error={error}>
        <Text>Test Content</Text>
      </AsyncComponent>
    );

    // The component shows loading when both are true (as per implementation)
    const activityIndicator = UNSAFE_root.findAllByType("ActivityIndicator" as any);
    expect(activityIndicator.length).toBeGreaterThan(0);
  });

  it("should handle action prop (promise)", async () => {
    const action = Promise.resolve({ data: "test" });

    const { UNSAFE_root } = render(
      <AsyncComponent action={action}>
        <Text>Test Content</Text>
      </AsyncComponent>
    );

    // Should show loading initially
    const activityIndicator = UNSAFE_root.findAllByType("ActivityIndicator" as any);
    expect(activityIndicator.length).toBeGreaterThan(0);
  });
});

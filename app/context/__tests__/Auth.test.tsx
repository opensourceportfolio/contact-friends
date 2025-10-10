import { renderHook, waitFor } from "@testing-library/react-native";
import { useContext } from "react";
import { AuthContext, AuthProvider } from "../Auth";
import * as LocalAuthentication from "expo-local-authentication";
import Constants from "expo-constants";

jest.mock("expo-local-authentication");
jest.mock("expo-constants");

describe("AuthProvider", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render children", () => {
    (Constants.isDevice as boolean) = false;

    const { result } = renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    expect(result.current).toBeDefined();
  });

  it("should default to authenticated state", () => {
    (Constants.isDevice as boolean) = false;

    const { result } = renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    expect(result.current.authenticated).toBe(true);
  });

  it("should not authenticate when not on device", () => {
    (Constants.isDevice as boolean) = false;

    renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    expect(LocalAuthentication.authenticateAsync).not.toHaveBeenCalled();
  });

  it("should authenticate when on device", async () => {
    (Constants.isDevice as boolean) = true;
    (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({
      success: true,
    });

    renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(LocalAuthentication.authenticateAsync).toHaveBeenCalled();
    });
  });

  it("should set authenticated to true on successful authentication", async () => {
    (Constants.isDevice as boolean) = true;
    (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({
      success: true,
    });

    const { result } = renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.authenticated).toBe(true);
    });
  });

  it("should set authenticated to false on failed authentication", async () => {
    (Constants.isDevice as boolean) = true;
    (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({
      success: false,
    });

    const { result } = renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.authenticated).toBe(false);
    });
  });

  it("should handle authentication error gracefully", async () => {
    (Constants.isDevice as boolean) = true;
    (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({
      success: false,
      error: "User canceled authentication",
    });

    const { result } = renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.authenticated).toBe(false);
    });
  });

  it("should only authenticate once on mount", async () => {
    (Constants.isDevice as boolean) = true;
    (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({
      success: true,
    });

    renderHook(() => useContext(AuthContext), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(LocalAuthentication.authenticateAsync).toHaveBeenCalledTimes(1);
    });

    // Wait a bit more to ensure it's not called again
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(LocalAuthentication.authenticateAsync).toHaveBeenCalledTimes(1);
  });
});

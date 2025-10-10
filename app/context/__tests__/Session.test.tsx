import { renderHook, waitFor } from "@testing-library/react-native";
import { useContext } from "react";
import { SessionContext, SessionProvider } from "../Session";
import { supabase } from "../../lib/supabase";
import { useContactFriendsStore } from "../../store";
import type { Session } from "@supabase/supabase-js";

jest.mock("../../lib/supabase");
jest.mock("../../store");

describe("SessionProvider", () => {
  const mockSetUser = jest.fn();
  const mockLog = jest.fn();
  const mockUnsubscribe = jest.fn();

  let mockAuthStateCallback: ((event: string, session: Session | null) => void) | null = null;

  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthStateCallback = null;

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          setUser: mockSetUser,
          log: mockLog,
          user: null,
        };
        return selector(store);
      }
    );

    // Mock Supabase auth
    (supabase.auth.getSession as jest.Mock) = jest.fn();
    (supabase.auth.onAuthStateChange as jest.Mock) = jest.fn((callback) => {
      mockAuthStateCallback = callback;
      return {
        data: {
          subscription: {
            unsubscribe: mockUnsubscribe,
          },
        },
      };
    });
  });

  it("should render children", () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const { result } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    expect(result.current).toBeDefined();
  });

  it("should set loading state initially", () => {
    (supabase.auth.getSession as jest.Mock).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    const { result } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    expect(result.current.loading).toBe(true);
    expect(result.current.session).toBeNull();
  });

  it("should fetch session on mount", async () => {
    const mockSession = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      access_token: "token",
    } as Session;

    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: mockSession },
      error: null,
    });

    const { result } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toEqual(mockSession);
    expect(mockSetUser).toHaveBeenCalledWith(mockSession.user);
  });

  it("should handle session fetch error", async () => {
    const mockError = new Error("Failed to fetch session");

    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: mockError,
    });

    const { result } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toBeNull();
    expect(result.current.error).toEqual(mockError);
  });

  it("should handle session fetch rejection", async () => {
    const mockError = new Error("Network error");

    (supabase.auth.getSession as jest.Mock).mockRejectedValue(mockError);

    const { result } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toBeNull();
    expect(result.current.error).toEqual(mockError);
  });

  it("should handle null session", async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const { result } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(supabase.auth.getSession).toHaveBeenCalled();
    });

    // Wait a bit for the async operation to complete
    await new Promise(resolve => setTimeout(resolve, 50));

    expect(result.current.session).toBeNull();
    expect(mockSetUser).not.toHaveBeenCalled();
  });

  it("should subscribe to auth state changes", async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: null,
    });

    renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });
  });

  it("should update state on auth state change", async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const { result } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(supabase.auth.getSession).toHaveBeenCalled();
    });

    // Wait a bit for the async operation to complete
    await new Promise(resolve => setTimeout(resolve, 50));

    const newSession = {
      user: {
        id: "user-456",
        email: "newuser@example.com",
      },
      access_token: "new-token",
    } as Session;

    // Trigger auth state change
    if (mockAuthStateCallback) {
      mockAuthStateCallback("SIGNED_IN", newSession);
    }

    await waitFor(() => {
      expect(result.current.session).toEqual(newSession);
    });

    expect(mockLog).toHaveBeenCalledWith(
      expect.stringContaining("newuser@example.com")
    );
  });

  it("should log auth state changes with no user", async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: null,
    });

    renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    // Trigger auth state change with no session
    if (mockAuthStateCallback) {
      mockAuthStateCallback("SIGNED_OUT", null);
    }

    await waitFor(() => {
      expect(mockLog).toHaveBeenCalledWith(
        expect.stringContaining("<no user email>")
      );
    });
  });

  it("should unsubscribe on unmount", async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const { unmount } = renderHook(() => useContext(SessionContext), {
      wrapper: ({ children }) => <SessionProvider>{children}</SessionProvider>,
    });

    await waitFor(() => {
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    unmount();

    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});

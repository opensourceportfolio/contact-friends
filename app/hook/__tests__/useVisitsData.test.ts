import { renderHook, waitFor } from "@testing-library/react-native";
import { useVisitsData } from "../useVisitsData";
import { useContactFriendsStore } from "../../store";
import { supabase } from "../../lib/supabase";
import type { Visit } from "../../type/model";

jest.mock("../../lib/supabase");
jest.mock("../../store");

describe("useVisitsData", () => {
  const mockSetVisits = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          visits: null,
          setVisits: mockSetVisits,
          addVisit: jest.fn(),
          removeVisit: jest.fn(),
        };
        return selector(store);
      }
    );
  });

  it("should fetch visits for a friend on mount", async () => {
    const friendId = 1;
    const mockVisits: Visit[] = [
      { id: 1, friend: friendId, date: "2024-01-01" },
      { id: 2, friend: friendId, date: "2024-01-05" },
    ];

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        filter: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: mockVisits,
            error: null,
          }),
        }),
      }),
    });

    const { result } = renderHook(() => useVisitsData(friendId));

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockSetVisits).toHaveBeenCalledWith(friendId, []);
    expect(mockSetVisits).toHaveBeenCalledWith(friendId, mockVisits);
  });

  it("should handle errors when fetching visits", async () => {
    const friendId = 1;
    const mockError = { message: "Database error", code: "500" };

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        filter: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: mockError,
          }),
        }),
      }),
    });

    const { result } = renderHook(() => useVisitsData(friendId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toEqual(mockError);
  });

  it("should not fetch when visits already exist for friend", () => {
    const friendId = 1;
    const existingVisits: Visit[] = [
      { id: 1, friend: friendId, date: "2024-01-01" },
    ];

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          visits: { [friendId]: existingVisits },
          setVisits: mockSetVisits,
          addVisit: jest.fn(),
          removeVisit: jest.fn(),
        };
        return selector(store);
      }
    );

    const { result } = renderHook(() => useVisitsData(friendId));

    expect(result.current.loading).toBeUndefined();
    expect(result.current.visits).toEqual(existingVisits);
    expect(mockSetVisits).not.toHaveBeenCalled();
  });

  it("should refetch when friendId changes", async () => {
    const mockVisits1: Visit[] = [{ id: 1, friend: 1, date: "2024-01-01" }];
    const mockVisits2: Visit[] = [{ id: 2, friend: 2, date: "2024-01-02" }];

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        filter: jest.fn().mockReturnValue({
          eq: jest.fn()
            .mockResolvedValueOnce({ data: mockVisits1, error: null })
            .mockResolvedValueOnce({ data: mockVisits2, error: null }),
        }),
      }),
    });

    const { result, rerender } = renderHook(
      ({ friendId }) => useVisitsData(friendId),
      { initialProps: { friendId: 1 } }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockSetVisits).toHaveBeenCalledWith(1, mockVisits1);

    rerender({ friendId: 2 });

    await waitFor(() => {
      expect(mockSetVisits).toHaveBeenCalledWith(2, []);
    });
  });

  it("should return all store functions", () => {
    const mockAddVisit = jest.fn();
    const mockRemoveVisit = jest.fn();
    const existingVisits: Visit[] = [
      { id: 1, friend: 1, date: "2024-01-01" },
    ];

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          visits: { 1: existingVisits },
          setVisits: mockSetVisits,
          addVisit: mockAddVisit,
          removeVisit: mockRemoveVisit,
        };
        return selector(store);
      }
    );

    const { result } = renderHook(() => useVisitsData(1));

    expect(result.current.setVisits).toBe(mockSetVisits);
    expect(result.current.addVisit).toBe(mockAddVisit);
    expect(result.current.removeVisit).toBe(mockRemoveVisit);
  });
});

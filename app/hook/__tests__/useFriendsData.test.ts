import { renderHook, waitFor } from "@testing-library/react-native";
import { useFriendsData } from "../useFriendsData";
import { useContactFriendsStore } from "../../store";
import { supabase } from "../../lib/supabase";
import type { FriendWithVisit } from "../../type/model";

jest.mock("../../lib/supabase");
jest.mock("../../store");

describe("useFriendsData", () => {
  const mockSetFriends = jest.fn();
  const mockLog = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          friends: null,
          setFriends: mockSetFriends,
          addFriend: jest.fn(),
          removeFriend: jest.fn(),
          log: mockLog,
        };
        return selector(store);
      }
    );
  });

  it("should fetch friends on mount when friends is null", async () => {
    const mockFriends: FriendWithVisit[] = [
      { id: 1, name: "John", avatar: null, frequency: "30", latest_date: null },
      { id: 2, name: "Jane", avatar: null, frequency: "60", latest_date: null },
    ];

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue({
        data: mockFriends,
        error: null,
      }),
    });

    const { result } = renderHook(() => useFriendsData());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockSetFriends).toHaveBeenCalledWith([]);
    expect(mockSetFriends).toHaveBeenCalledWith(mockFriends);
  });

  it("should handle errors when fetching friends", async () => {
    const mockError = { message: "Database error", code: "500" };

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue({
        data: null,
        error: mockError,
      }),
    });

    const { result } = renderHook(() => useFriendsData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toEqual(mockError);
  });

  it("should not fetch when friends already exist", () => {
    const existingFriends: FriendWithVisit[] = [
      { id: 1, name: "John", avatar: null, frequency: "30", latest_date: null },
    ];

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          friends: existingFriends,
          setFriends: mockSetFriends,
          addFriend: jest.fn(),
          removeFriend: jest.fn(),
          log: mockLog,
        };
        return selector(store);
      }
    );

    const { result } = renderHook(() => useFriendsData());

    expect(result.current.loading).toBe(false);
    expect(result.current.friends).toEqual(existingFriends);
    expect(mockSetFriends).not.toHaveBeenCalled();
  });

  it("should return all store functions", () => {
    const mockAddFriend = jest.fn();
    const mockRemoveFriend = jest.fn();

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          friends: [],
          setFriends: mockSetFriends,
          addFriend: mockAddFriend,
          removeFriend: mockRemoveFriend,
          log: mockLog,
        };
        return selector(store);
      }
    );

    const { result } = renderHook(() => useFriendsData());

    expect(result.current.setFriends).toBe(mockSetFriends);
    expect(result.current.addFriend).toBe(mockAddFriend);
    expect(result.current.removeFriend).toBe(mockRemoveFriend);
  });
});

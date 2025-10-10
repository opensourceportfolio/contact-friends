import { createStore } from "../testUtils";
import { supabase } from "../../lib/supabase";
import type { Friend, FriendWithVisit } from "../../type/model";

jest.mock("../../lib/supabase");

describe("friendsSlice", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    jest.clearAllMocks();
  });

  describe("setFriends", () => {
    it("should set friends in store", () => {
      const mockFriends: FriendWithVisit[] = [
        { id: 1, name: "John", avatar: null, frequency: "30", latest_date: null },
        { id: 2, name: "Jane", avatar: null, frequency: "60", latest_date: null },
      ];

      store.getState().setFriends(mockFriends);

      expect(store.getState().friends).toEqual(mockFriends);
    });
  });

  describe("addFriend", () => {
    it("should add a friend successfully", async () => {
      const newFriend: Omit<Friend, "id"> = {
        name: "Bob",
        avatar: null,
        frequency: "30",
      };

      const mockResponse = { id: 1, ...newFriend };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockResponse,
              error: null,
            }),
          }),
        }),
      });

      // Set user to pass authentication check
      store.getState().setUser({ id: "user-123" } as any);

      const result = await store.getState().addFriend(newFriend);

      expect(result).toEqual(mockResponse);
      expect(store.getState().friends).toContainEqual({
        ...mockResponse,
        latest_date: null,
      });
    });

    it("should reject when not authenticated", async () => {
      const newFriend: Omit<Friend, "id"> = {
        name: "Bob",
        avatar: null,
        frequency: "30",
      };

      // No user set
      await expect(store.getState().addFriend(newFriend)).rejects.toBe(
        "Not authenticated"
      );
    });

    it("should reject on database error", async () => {
      const newFriend: Omit<Friend, "id"> = {
        name: "Bob",
        avatar: null,
        frequency: "30",
      };

      const mockError = { message: "Database error", code: "500" };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: mockError,
            }),
          }),
        }),
      });

      store.getState().setUser({ id: "user-123" } as any);

      await expect(store.getState().addFriend(newFriend)).rejects.toEqual(
        mockError
      );
    });
  });

  describe("removeFriend", () => {
    it("should remove a friend successfully", async () => {
      const mockFriends: FriendWithVisit[] = [
        { id: 1, name: "John", avatar: null, frequency: "30", latest_date: null },
        { id: 2, name: "Jane", avatar: null, frequency: "60", latest_date: null },
      ];

      store.getState().setFriends(mockFriends);

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      await store.getState().removeFriend(1);

      expect(store.getState().friends).toHaveLength(1);
      expect(store.getState().friends?.[0].id).toBe(2);
    });

    it("should reject on database error", async () => {
      const mockError = { message: "Delete failed", code: "500" };

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: mockError,
          }),
        }),
      });

      await expect(store.getState().removeFriend(1)).rejects.toEqual(mockError);
    });
  });

  describe("updateFriend", () => {
    it("should update a friend successfully", async () => {
      const mockFriends: FriendWithVisit[] = [
        { id: 1, name: "John", avatar: null, frequency: "30", latest_date: null },
      ];

      store.getState().setFriends(mockFriends);
      store.getState().setUser({ id: "user-123" } as any);

      const updatedFriend: FriendWithVisit = {
        ...mockFriends[0],
        name: "John Updated",
      };

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      await store.getState().updateFriend(updatedFriend);

      expect(store.getState().friends?.[0].name).toBe("John Updated");
    });

    it("should reject when not authenticated", async () => {
      const friend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: null,
      };

      await expect(store.getState().updateFriend(friend)).rejects.toBe(
        "Not authenticated"
      );
    });

    it("should reject on database error", async () => {
      const mockError = { message: "Update failed", code: "500" };

      store.getState().setUser({ id: "user-123" } as any);

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: mockError,
          }),
        }),
      });

      const friend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: null,
      };

      await expect(store.getState().updateFriend(friend)).rejects.toEqual(
        mockError
      );
    });
  });

  describe("resetFriends", () => {
    it("should reset friends and visits", () => {
      const mockFriends: FriendWithVisit[] = [
        { id: 1, name: "John", avatar: null, frequency: "30", latest_date: null },
      ];

      store.getState().setFriends(mockFriends);
      store.getState().resetFriends();

      expect(store.getState().friends).toBeNull();
      expect(store.getState().visits).toBeNull();
    });
  });
});

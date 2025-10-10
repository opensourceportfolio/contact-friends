import { createStore } from "../testUtils";
import { supabase } from "../../lib/supabase";
import type { FriendWithVisit, Visit } from "../../type/model";

jest.mock("../../lib/supabase");

describe("visitsSlice", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    jest.clearAllMocks();
  });

  describe("setVisits", () => {
    it("should set visits for a friend", () => {
      const mockVisits: Visit[] = [
        { id: 1, friend: 1, date: "2024-01-01" },
        { id: 2, friend: 1, date: "2024-01-05" },
      ];

      store.getState().setVisits(1, mockVisits);

      expect(store.getState().visits?.[1]).toEqual(mockVisits);
    });
  });

  describe("addVisit", () => {
    it("should add a visit successfully", async () => {
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: null,
      };

      const mockVisit: Visit = {
        id: 1,
        friend: 1,
        date: new Date().toISOString(),
      };

      store.getState().setFriends([mockFriend]);
      store.getState().setVisits(1, []);

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockVisit,
              error: null,
            }),
          }),
        }),
      });

      const result = await store.getState().addVisit(new Date(), mockFriend);

      expect(result).toEqual(mockVisit);
      expect(store.getState().visits?.[1]).toContainEqual(mockVisit);
    });

    it("should update friend's latest_date when adding visit", async () => {
      const date = new Date();
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: null,
      };

      const mockVisit: Visit = {
        id: 1,
        friend: 1,
        date: date.toISOString(),
      };

      store.getState().setFriends([mockFriend]);
      store.getState().setVisits(1, []);

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockVisit,
              error: null,
            }),
          }),
        }),
      });

      await store.getState().addVisit(date, mockFriend);

      const updatedFriend = store.getState().friends?.[0];
      expect(updatedFriend?.latest_date).toBe(date.toISOString());
    });

    it("should reject on database error", async () => {
      const mockError = { message: "Insert failed", code: "500" };
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: null,
      };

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

      await expect(
        store.getState().addVisit(new Date(), mockFriend)
      ).rejects.toEqual(mockError);
    });
  });

  describe("removeVisit", () => {
    it("should remove a visit successfully", async () => {
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: "2024-01-05",
      };

      const mockVisits: Visit[] = [
        { id: 1, friend: 1, date: "2024-01-01" },
        { id: 2, friend: 1, date: "2024-01-05" },
      ];

      store.getState().setFriends([mockFriend]);
      store.getState().setVisits(1, mockVisits);

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      await store.getState().removeVisit(1, 1);

      expect(store.getState().visits?.[1]).toHaveLength(1);
      expect(store.getState().visits?.[1][0].id).toBe(2);
    });

    it("should update friend's latest_date after removing visit", async () => {
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: "2024-01-05",
      };

      const mockVisits: Visit[] = [
        { id: 1, friend: 1, date: "2024-01-01" },
        { id: 2, friend: 1, date: "2024-01-05" },
      ];

      store.getState().setFriends([mockFriend]);
      store.getState().setVisits(1, mockVisits);

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      await store.getState().removeVisit(1, 2);

      const updatedFriend = store.getState().friends?.[0];
      expect(updatedFriend?.latest_date).toBe("2024-01-01");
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

      await expect(store.getState().removeVisit(1, 1)).rejects.toEqual(
        mockError
      );
    });

    it("should reject for invalid visit or friend", async () => {
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: null,
      };

      store.getState().setFriends([mockFriend]);
      store.getState().setVisits(1, []);

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      await expect(store.getState().removeVisit(1, 999)).rejects.toBe(
        "Invalid visit for a friend"
      );
    });
  });

  describe("updateVisit", () => {
    it("should update a visit successfully", async () => {
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: "2024-01-01",
      };

      const mockVisits: Visit[] = [
        { id: 1, friend: 1, date: "2024-01-01" },
      ];

      store.getState().setFriends([mockFriend]);
      store.getState().setVisits(1, mockVisits);

      const updatedVisit: Visit = {
        id: 1,
        friend: 1,
        date: "2024-01-10",
      };

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      await store.getState().updateVisit(1, updatedVisit);

      expect(store.getState().visits?.[1][0].date).toBe("2024-01-10");
    });

    it("should update friend's latest_date after updating visit", async () => {
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: "2024-01-01",
      };

      const mockVisits: Visit[] = [
        { id: 1, friend: 1, date: "2024-01-01" },
      ];

      store.getState().setFriends([mockFriend]);
      store.getState().setVisits(1, mockVisits);

      const updatedVisit: Visit = {
        id: 1,
        friend: 1,
        date: "2024-01-15",
      };

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      await store.getState().updateVisit(1, updatedVisit);

      const updatedFriend = store.getState().friends?.[0];
      expect(updatedFriend?.latest_date).toBe("2024-01-15");
    });

    it("should reject for invalid friend", async () => {
      const updatedVisit: Visit = {
        id: 1,
        friend: 999,
        date: "2024-01-10",
      };

      await expect(
        store.getState().updateVisit(999, updatedVisit)
      ).rejects.toBe("Invalid friend for visit");
    });

    it("should reject on database error", async () => {
      const mockError = { message: "Update failed", code: "500" };
      const mockFriend: FriendWithVisit = {
        id: 1,
        name: "John",
        avatar: null,
        frequency: "30",
        latest_date: "2024-01-01",
      };

      store.getState().setFriends([mockFriend]);

      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: mockError,
          }),
        }),
      });

      const updatedVisit: Visit = {
        id: 1,
        friend: 1,
        date: "2024-01-10",
      };

      await expect(
        store.getState().updateVisit(1, updatedVisit)
      ).rejects.toEqual(mockError);
    });
  });
});

import { createStore } from "../testUtils";
import type { User } from "@supabase/supabase-js";

describe("userSlice", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
  });

  describe("setUser", () => {
    it("should set user in store", () => {
      const mockUser = {
        id: "user-123",
        email: "test@example.com",
        app_metadata: {},
        user_metadata: {},
        aud: "authenticated",
        created_at: new Date().toISOString(),
      } as User;

      store.getState().setUser(mockUser);

      expect(store.getState().user).toEqual(mockUser);
    });

    it("should update existing user", () => {
      const mockUser1 = {
        id: "user-123",
        email: "test@example.com",
      } as User;

      const mockUser2 = {
        id: "user-456",
        email: "new@example.com",
      } as User;

      store.getState().setUser(mockUser1);
      expect(store.getState().user?.id).toBe("user-123");

      store.getState().setUser(mockUser2);
      expect(store.getState().user?.id).toBe("user-456");
    });

    it("should handle null user (logout)", () => {
      const mockUser = {
        id: "user-123",
        email: "test@example.com",
      } as User;

      store.getState().setUser(mockUser);
      expect(store.getState().user).toBeTruthy();

      store.getState().setUser(null);
      expect(store.getState().user).toBeNull();
    });
  });
});

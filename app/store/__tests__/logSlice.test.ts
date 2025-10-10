import { createStore } from "../testUtils";

describe("logSlice", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
  });

  describe("log", () => {
    it("should add message to logs array", () => {
      const message = "Test log message";

      store.getState().log(message);

      expect(store.getState().logs).toContain(message);
    });

    it("should add objects to logs array", () => {
      const logData = {
        operation: "test",
        data: { id: 1, name: "Test" },
      };

      store.getState().log(logData);

      expect(store.getState().logs).toContainEqual(logData);
    });

    it("should accumulate multiple log entries", () => {
      store.getState().log("Message 1");
      store.getState().log("Message 2");
      store.getState().log("Message 3");

      expect(store.getState().logs).toEqual(["Message 1", "Message 2", "Message 3"]);
    });

    it("should handle null and undefined", () => {
      store.getState().log(null);
      expect(store.getState().logs).toContain(null);

      store.getState().log(undefined);
      expect(store.getState().logs).toContain(undefined);
    });
  });
});

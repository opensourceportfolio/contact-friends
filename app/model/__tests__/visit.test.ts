import { latestVisitDate } from "../visit";
import type { Visit } from "../../type/model";

describe("visit utilities", () => {
  describe("latestVisitDate", () => {
    it("should return null for empty array", () => {
      expect(latestVisitDate([])).toBeNull();
    });

    it("should return the latest date from visits", () => {
      const visits: Visit[] = [
        { id: 1, friend: 1, date: "2024-01-01" },
        { id: 2, friend: 1, date: "2024-01-05" },
        { id: 3, friend: 1, date: "2024-01-03" },
      ];

      expect(latestVisitDate(visits)).toBe("2024-01-05");
    });

    it("should handle single visit", () => {
      const visits: Visit[] = [{ id: 1, friend: 1, date: "2024-01-01" }];

      expect(latestVisitDate(visits)).toBe("2024-01-01");
    });

    it("should handle visits with same date", () => {
      const visits: Visit[] = [
        { id: 1, friend: 1, date: "2024-01-01" },
        { id: 2, friend: 1, date: "2024-01-01" },
      ];

      expect(latestVisitDate(visits)).toBe("2024-01-01");
    });
  });
});

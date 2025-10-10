import { lastSeen, maxDate, FrequencyLabels, frequencyOptions } from "../frequency";
import type { FriendWithVisit } from "../../type/model";

describe("frequency utilities", () => {
  describe("lastSeen", () => {
    it("should return Infinity when latest_date is null", () => {
      const friend: FriendWithVisit = {
        id: 1,
        name: "Test Friend",
        avatar: null,
        frequency: "30",
        latest_date: null,
      };

      expect(lastSeen(friend)).toBe(Number.POSITIVE_INFINITY);
    });

    it("should return days since latest_date", () => {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      const friend: FriendWithVisit = {
        id: 1,
        name: "Test Friend",
        avatar: null,
        frequency: "30",
        latest_date: threeDaysAgo.toISOString(),
      };

      const result = lastSeen(friend);
      expect(result).toBeGreaterThanOrEqual(2);
      expect(result).toBeLessThanOrEqual(4);
    });

    it("should return 0 for today's date", () => {
      const friend: FriendWithVisit = {
        id: 1,
        name: "Test Friend",
        avatar: null,
        frequency: "30",
        latest_date: new Date().toISOString(),
      };

      expect(lastSeen(friend)).toBeLessThan(1);
    });
  });

  describe("maxDate", () => {
    it("should return the later date", () => {
      const date1 = "2024-01-01";
      const date2 = "2024-01-02";

      expect(maxDate(date1, date2)).toBe(date2);
      expect(maxDate(date2, date1)).toBe(date2);
    });

    it("should handle null values", () => {
      const date = "2024-01-01";

      expect(maxDate(null, date)).toBe(date);
      expect(maxDate(date, null)).toBe(date);
      expect(maxDate(null, null)).toBe(null);
    });

    it("should treat empty string as less than any date", () => {
      const date = "2024-01-01";

      expect(maxDate("", date)).toBe(date);
      expect(maxDate(date, "")).toBe(date);
    });
  });

  describe("FrequencyLabels", () => {
    it("should have correct labels", () => {
      expect(FrequencyLabels["30"]).toBe("Monthly");
      expect(FrequencyLabels["60"]).toBe("2 Months");
      expect(FrequencyLabels["90"]).toBe("3 Months");
      expect(FrequencyLabels["180"]).toBe("6 Months");
    });
  });

  describe("frequencyOptions", () => {
    it("should contain all frequency keys", () => {
      expect(frequencyOptions).toEqual(["30", "60", "90", "180"]);
    });
  });
});

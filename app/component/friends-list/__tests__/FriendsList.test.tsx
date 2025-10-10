import React from "react";
import { render, waitFor } from "@testing-library/react-native";
import { FriendsList } from "../index";
import type { FriendWithVisit } from "../../../type/model";

// Mock FriendRow to avoid @rneui dependency issues
jest.mock("../FriendRow", () => {
  const React = require("react");
  const { Text } = require("react-native");
  return {
    FriendRow: ({ friend }: any) => React.createElement(Text, null, friend.name),
  };
});

// Mock the useFriendsData hook
jest.mock("../../../hook/useFriendsData", () => ({
  useFriendsData: jest.fn(),
}));

import { useFriendsData } from "../../../hook/useFriendsData";

const mockFriends: FriendWithVisit[] = [
  {
    id: 1,
    name: "John Doe",
    avatar: null,
    frequency: "30",
    latest_date: "2024-01-01",
  },
  {
    id: 2,
    name: "Jane Smith",
    avatar: null,
    frequency: "60",
    latest_date: "2023-12-01",
  },
  {
    id: 3,
    name: "Bob Johnson",
    avatar: null,
    frequency: "30",
    latest_date: null,
  },
];

describe("FriendsList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should show loading state", () => {
    (useFriendsData as jest.Mock).mockReturnValue({
      loading: true,
      friends: null,
      error: undefined,
    });

    const { UNSAFE_root } = render(<FriendsList />);

    const activityIndicator = UNSAFE_root.findAllByType("ActivityIndicator" as any);
    expect(activityIndicator.length).toBeGreaterThan(0);
  });

  it("should show error state", () => {
    const error = new Error("Failed to load");

    (useFriendsData as jest.Mock).mockReturnValue({
      loading: false,
      friends: [],
      error,
    });

    const { getByText } = render(<FriendsList />);

    expect(getByText(/Failed to load/)).toBeTruthy();
  });

  it("should render friends list", async () => {
    (useFriendsData as jest.Mock).mockReturnValue({
      loading: false,
      friends: mockFriends,
      error: undefined,
    });

    const { getByText } = render(<FriendsList />);

    await waitFor(() => {
      expect(getByText("John Doe")).toBeTruthy();
      expect(getByText("Jane Smith")).toBeTruthy();
      expect(getByText("Bob Johnson")).toBeTruthy();
    });
  });

  it("should filter friends by frequency", async () => {
    (useFriendsData as jest.Mock).mockReturnValue({
      loading: false,
      friends: mockFriends,
      error: undefined,
    });

    const { getByText, queryByText } = render(<FriendsList frequency="30" />);

    await waitFor(() => {
      expect(getByText("John Doe")).toBeTruthy();
      expect(getByText("Bob Johnson")).toBeTruthy();
      expect(queryByText("Jane Smith")).toBeNull(); // frequency is 60
    });
  });

  it("should show late friends when no frequency is specified", async () => {
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

    const lateFriends: FriendWithVisit[] = [
      {
        id: 1,
        name: "Late Friend",
        avatar: null,
        frequency: "30", // Should contact every 30 days
        latest_date: twoMonthsAgo.toISOString(), // But haven't in 60 days
      },
    ];

    (useFriendsData as jest.Mock).mockReturnValue({
      loading: false,
      friends: lateFriends,
      error: undefined,
    });

    const { getByText } = render(<FriendsList />);

    await waitFor(() => {
      expect(getByText("Late Friend")).toBeTruthy();
    });
  });
});

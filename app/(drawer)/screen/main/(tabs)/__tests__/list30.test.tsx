import React from "react";
import { render } from "@testing-library/react-native";
import Page from "../list30";

// Mock FriendsList component
jest.mock("../../../../../component/friends-list", () => ({
  FriendsList: "FriendsList",
}));

describe("List30 Page", () => {
  it("should render FriendsList with frequency='30'", () => {
    const { UNSAFE_root } = render(<Page />);

    const friendsList = UNSAFE_root.findAllByType("FriendsList" as any)[0];
    expect(friendsList).toBeTruthy();
    expect(friendsList.props.frequency).toBe("30");
  });
});

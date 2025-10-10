import React from "react";
import { render } from "@testing-library/react-native";
import Page from "../late";

// Mock FriendsList component
jest.mock("../../../../../component/friends-list", () => ({
  FriendsList: "FriendsList",
}));

describe("Late Page", () => {
  it("should render FriendsList without frequency prop", () => {
    const { UNSAFE_root } = render(<Page />);

    const friendsList = UNSAFE_root.findAllByType("FriendsList" as any)[0];
    expect(friendsList).toBeTruthy();
    expect(friendsList.props.frequency).toBeUndefined();
  });
});

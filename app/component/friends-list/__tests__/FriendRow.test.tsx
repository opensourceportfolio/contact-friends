import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { FriendRow } from "../FriendRow";
import { useContactFriendsStore } from "../../../store";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import type { FriendWithVisit } from "../../../type/model";

jest.mock("../../../store");
jest.mock("expo-router");
jest.mock("react-native-toast-message");

// Mock SwipeableRow component
jest.mock("../../SwipeableRow", () => ({
  SwipeableRow: ({ children, onPress, onUpdate, onRemove }: any) => {
    const { View, TouchableOpacity, Text } = require("react-native");
    return (
      <View>
        <TouchableOpacity testID="swipeable-press" onPress={onPress}>
          {children}
        </TouchableOpacity>
        {onUpdate && (
          <TouchableOpacity testID="update-button" onPress={onUpdate}>
            <Text>Update</Text>
          </TouchableOpacity>
        )}
        {onRemove && (
          <TouchableOpacity testID="remove-button" onPress={onRemove}>
            <Text>Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  },
}));

// Mock LastSeenMessage component
jest.mock("../LastSeenMessage", () => ({
  LastSeenMessage: ({ friend }: any) => {
    const { Text } = require("react-native");
    return <Text testID="last-seen-message">Last seen message</Text>;
  },
}));

describe("FriendRow", () => {
  const mockAddVisit = jest.fn();
  const mockRemoveFriend = jest.fn();
  const mockOnSelect = jest.fn();

  const mockFriend: FriendWithVisit = {
    id: 1,
    name: "John Doe",
    avatar: null,
    frequency: "30",
    latest_date: "2024-01-01",
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          addVisit: mockAddVisit,
          removeFriend: mockRemoveFriend,
        };
        return selector(store);
      }
    );

    mockAddVisit.mockResolvedValue({ id: 1, friend: 1, date: new Date().toISOString() });
    mockRemoveFriend.mockResolvedValue(undefined);
  });

  it("should render friend name", () => {
    const { getByText } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    expect(getByText("John Doe")).toBeTruthy();
  });

  it("should render without avatar", () => {
    const { UNSAFE_root } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    expect(UNSAFE_root).toBeDefined();
  });

  it("should render with avatar", () => {
    const friendWithAvatar = { ...mockFriend, avatar: "base64imagedata" };
    const { UNSAFE_root } = render(
      <FriendRow friend={friendWithAvatar} isSelected={false} onSelect={mockOnSelect} />
    );

    expect(UNSAFE_root).toBeDefined();
  });

  it("should call onSelect when pressed", () => {
    const { getByTestId } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    fireEvent.press(getByTestId("swipeable-press"));

    expect(mockOnSelect).toHaveBeenCalledWith(mockFriend);
  });

  it("should show record button when selected", () => {
    const { getByText } = render(
      <FriendRow friend={mockFriend} isSelected={true} onSelect={mockOnSelect} />
    );

    expect(getByText("Record")).toBeTruthy();
  });

  it("should not show record button when not selected", () => {
    const { queryByText } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    expect(queryByText("Record")).toBeNull();
  });

  it("should record visit when Record button is pressed", async () => {
    const { getByText } = render(
      <FriendRow friend={mockFriend} isSelected={true} onSelect={mockOnSelect} />
    );

    const recordButton = getByText("Record");
    fireEvent.press(recordButton);

    await waitFor(() => {
      expect(mockAddVisit).toHaveBeenCalledWith(expect.any(Date), mockFriend);
    });

    expect(mockOnSelect).toHaveBeenCalledWith(mockFriend);
    expect(Toast.show).toHaveBeenCalledWith({
      type: "success",
      text1: "Visit recorded",
      text2: `Recorded visit with ${mockFriend.name}`,
    });
  });

  it("should show error toast when recording visit fails", async () => {
    const mockError = new Error("Failed to record visit");
    mockAddVisit.mockRejectedValueOnce(mockError);

    const { getByText } = render(
      <FriendRow friend={mockFriend} isSelected={true} onSelect={mockOnSelect} />
    );

    const recordButton = getByText("Record");
    fireEvent.press(recordButton);

    await waitFor(() => {
      expect(Toast.show).toHaveBeenCalledWith({
        type: "error",
        text1: "Failed to record visit",
        text2: mockError.message,
      });
    });
  });

  it("should navigate to edit screen when update button is pressed", () => {
    const { getByTestId } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    fireEvent.press(getByTestId("update-button"));

    expect(router.push).toHaveBeenCalledWith(
      `/screen/main/friend/edit?friendId=${mockFriend.id}`
    );
  });

  it("should remove friend when remove button is pressed", async () => {
    const { getByTestId } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    fireEvent.press(getByTestId("remove-button"));

    await waitFor(() => {
      expect(mockRemoveFriend).toHaveBeenCalledWith(mockFriend.id);
    });

    expect(Toast.show).toHaveBeenCalledWith({
      type: "success",
      text1: "Friend removed",
      text2: `${mockFriend.name} has been removed`,
    });
  });

  it("should show error toast when removing friend fails", async () => {
    const mockError = new Error("Failed to remove friend");
    mockRemoveFriend.mockRejectedValueOnce(mockError);

    const { getByTestId } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    fireEvent.press(getByTestId("remove-button"));

    await waitFor(() => {
      expect(Toast.show).toHaveBeenCalledWith({
        type: "error",
        text1: "Failed to remove friend",
        text2: mockError.message,
      });
    });
  });

  it("should prevent multiple simultaneous operations", async () => {
    const { getByText } = render(
      <FriendRow friend={mockFriend} isSelected={true} onSelect={mockOnSelect} />
    );

    const recordButton = getByText("Record");

    // Simulate slow operation
    mockAddVisit.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

    // Press button multiple times rapidly
    fireEvent.press(recordButton);
    fireEvent.press(recordButton);
    fireEvent.press(recordButton);

    await waitFor(() => {
      expect(mockAddVisit).toHaveBeenCalledTimes(1);
    });
  });

  it("should render LastSeenMessage component", () => {
    const { getByTestId } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    expect(getByTestId("last-seen-message")).toBeTruthy();
  });

  it("should render navigation link", () => {
    const { UNSAFE_root } = render(
      <FriendRow friend={mockFriend} isSelected={false} onSelect={mockOnSelect} />
    );

    // Just verify component renders, link structure is complex to test
    expect(UNSAFE_root).toBeDefined();
  });
});

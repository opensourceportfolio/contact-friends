import { render } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import Edit from "../edit";
import { useContactFriendsStore } from "../../../../../store";
import type { FriendWithVisit } from "../../../../../type/model";

jest.mock("expo-router");
jest.mock("react-native-toast-message");
jest.mock("expo-image-picker");
jest.mock("expo-image-manipulator");
jest.mock("../../../../../store");

describe("Edit Screen", () => {
  const mockAddFriend = jest.fn();
  const mockUpdateFriend = jest.fn();
  const mockLog = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    (useLocalSearchParams as jest.Mock).mockReturnValue({});

    (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
      (selector: any) => {
        const store = {
          friends: [],
          addFriend: mockAddFriend,
          updateFriend: mockUpdateFriend,
          log: mockLog,
        };
        return selector(store);
      }
    );

    mockAddFriend.mockResolvedValue({ id: 1 });
    mockUpdateFriend.mockResolvedValue(undefined);
  });

  describe("Add new friend mode", () => {
    it("should render the screen in add mode", () => {
      const { UNSAFE_root } = render(<Edit />);
      expect(UNSAFE_root).toBeDefined();
    });

    it("should have a save button", () => {
      const { getByText } = render(<Edit />);
      expect(getByText("Save")).toBeTruthy();
    });
  });

  describe("Edit existing friend mode", () => {
    const mockFriend: FriendWithVisit = {
      id: 1,
      name: "Jane Doe",
      avatar: "existingAvatarBase64",
      frequency: "60",
      latest_date: "2024-01-01",
    };

    beforeEach(() => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({
        friendId: "1",
      });

      (useContactFriendsStore as unknown as jest.Mock).mockImplementation(
        (selector: any) => {
          const store = {
            friends: [mockFriend],
            addFriend: mockAddFriend,
            updateFriend: mockUpdateFriend,
            log: mockLog,
          };
          return selector(store);
        }
      );
    });

    it("should render the screen in edit mode", () => {
      const { UNSAFE_root } = render(<Edit />);
      expect(UNSAFE_root).toBeDefined();
    });

    it("should have a save button", () => {
      const { getByText } = render(<Edit />);
      expect(getByText("Save")).toBeTruthy();
    });

    it("should display the friend name", () => {
      const { getByDisplayValue } = render(<Edit />);
      expect(getByDisplayValue("Jane Doe")).toBeTruthy();
    });
  });
});

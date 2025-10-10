import { Avatar, Button, Icon, ListItem } from "@rneui/themed";
import { Link, router } from "expo-router";
import React, { useCallback } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import Toast from "react-native-toast-message";
import { useContactFriendsStore } from "../../store";
import type { FriendWithVisit } from "../../type/model";
import { SwipeableRow } from "../SwipeableRow";
import { LastSeenMessage } from "./LastSeenMessage";

type FriendRowProps = {
  friend: FriendWithVisit;
  isSelected: boolean;
  onSelect: (friend: FriendWithVisit) => void;
};

const recordStyle: StyleProp<ViewStyle> = {
  width: "100%",
  marginTop: 5,
};
export const FriendRow = React.memo(function FriendRow({ friend, isSelected, onSelect }: FriendRowProps) {
  const { avatar } = friend;
  const [loading, setLoading] = React.useState(false);
  const addVisit = useContactFriendsStore((s) => s.addVisit);
  const removeFriend = useContactFriendsStore((s) => s.removeFriend);

  const handleUpdateFriend = useCallback(() => {
    router.push(`/screen/main/friend/edit?friendId=${friend.id}`);
  }, [friend.id]);

  const handleRemoveFriend = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      await removeFriend(friend.id);
      Toast.show({
        type: "success",
        text1: "Friend removed",
        text2: `${friend.name} has been removed`,
      });
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to remove friend",
        text2: e instanceof Error ? e.message : "An error occurred",
      });
    } finally {
      setLoading(false);
    }
  }, [friend.id, friend.name, removeFriend, loading]);

  const handleRecordVisit = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      await addVisit(new Date(), friend);
      onSelect(friend); // Deselect the friend after recording
      Toast.show({
        type: "success",
        text1: "Visit recorded",
        text2: `Recorded visit with ${friend.name}`,
      });
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to record visit",
        text2: e instanceof Error ? e.message : "An error occurred",
      });
    } finally {
      setLoading(false);
    }
  }, [addVisit, friend, onSelect, loading]);

  return (
    <SwipeableRow
      onUpdate={handleUpdateFriend}
      onRemove={handleRemoveFriend}
      onPress={() => {
        onSelect(friend);
      }}
    >
      <Avatar
        key="avatar"
        rounded
        source={
          avatar
            ? {
                uri: `data:image/jpeg;base64,${avatar}`,
              }
            : undefined
        }
        icon={
          avatar
            ? undefined
            : {
                name: "person",
                type: "ionic",
                size: 26,
              }
        }
        containerStyle={{ backgroundColor: "#c2c2c2" }}
      />
      <ListItem.Content key="content" style={{ marginLeft: 15 }}>
        <ListItem.Title>{friend.name}</ListItem.Title>
        <ListItem.Subtitle>
          <LastSeenMessage friend={friend} />
        </ListItem.Subtitle>
        {isSelected && (
          <View style={recordStyle}>
            <Button
              title="Record"
              onPress={handleRecordVisit}
              loading={loading}
              disabled={loading}
              accessibilityLabel={`Record visit with ${friend.name}`}
              accessibilityHint="Records that you contacted this friend today"
            />
          </View>
        )}
      </ListItem.Content>
      <Link
        key="link"
        href={`/screen/main/friend/${friend.id}`}
        accessibilityLabel={`View ${friend.name}'s details`}
        accessibilityRole="button"
      >
        <Icon name="chevron-right" />
      </Link>
    </SwipeableRow>
  );
});

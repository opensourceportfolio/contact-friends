import { useCallback, useMemo, useState } from "react";
import { FlatList } from "react-native";
import { useFriendsData } from "../../hook/useFriendsData";
import { lastSeen } from "../../model/frequency";
import type { Frequency, FriendWithVisit } from "../../type/model";
import { AsyncComponent } from "../AsyncComponent";
import { FriendRow } from "./FriendRow";

type FriendsListProp = {
  frequency?: Frequency;
};

export function FriendsList({ frequency }: FriendsListProp) {
  const { loading, friends, error } = useFriendsData();
  const [selectedFriendId, setSelectedFriendId] = useState<number>();

  const filteredFriends = useMemo(() => {
    return friends?.filter((f) => {
      return frequency
        ? f.frequency === frequency
        : lastSeen(f) > Number.parseInt(f.frequency);
    });
  }, [friends, frequency]);

  const handleOnSelect = useCallback((friend: FriendWithVisit) => {
    setSelectedFriendId((prev) => (prev === friend.id ? undefined : friend.id));
  }, []);

  return (
    <AsyncComponent error={error} loading={loading || filteredFriends == null}>
      <FlatList
        data={filteredFriends}
        keyExtractor={(friend) => friend.id.toString()}
        renderItem={(friend) => {
          return (
            <FriendRow
              friend={friend.item}
              onSelect={handleOnSelect}
              isSelected={selectedFriendId === friend.item.id}
            />
          );
        }}
      />
    </AsyncComponent>
  );
}

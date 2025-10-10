import { Icon } from "@rneui/themed";
import { Link, Stack } from "expo-router";

export default function FriendsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        title: "Friends",
        headerRight: () => (
          <Link href="/screen/main/friend/edit" style={{ paddingRight: 20 }}>
            <Icon name="account-plus" type="material-community" />
          </Link>
        ),
      }}
    >
      <Stack.Screen
        name="friend/edit"
        options={{
          title: "Add Friend",
          headerRight: () => null,
        }}
      />
      <Stack.Screen
        name="friend/[friendId]/edit"
        options={{
          title: "Edit Friend",
          headerRight: () => null,
        }}
      />
    </Stack>
  );
}

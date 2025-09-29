import { Icon } from "@rneui/themed";
import { Link } from "expo-router";
import { Stack } from "expo-router";
import { AuthProvider } from "../context/Auth";

export default function DrawerLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen
          name="screen/main"
          options={{
            title: "Friends",
            headerRight: () => (
              <Link
                href="/screen/main/friend/edit"
                style={{ paddingRight: 20 }}
              >
                <Icon name="account-plus" type="material-community" />
              </Link>
            ),
          }}
        />
        <Stack.Screen
          name="screen/profile"
          options={{
            title: "Profile",
          }}
        />
      </Stack>
    </AuthProvider>
  );
}

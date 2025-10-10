import { Stack } from "expo-router";
import { AuthProvider } from "../context/Auth";

export default function DrawerLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen
          name="screen/main"
          options={{
            headerShown: false,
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

import { Slot } from "expo-router";
import Toast from "react-native-toast-message";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SessionProvider } from "./context/Session";

export default function MainLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <Slot />
        <Toast />
      </SessionProvider>
    </GestureHandlerRootView>
  );
}

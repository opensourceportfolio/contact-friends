import { Button, ButtonGroup, Image, Input } from "@rneui/themed";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Stack, router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Toast from "react-native-toast-message";
import { frequencyOptions, frequencyValues } from "../../../../model/frequency";
import { useContactFriendsStore } from "../../../../store";

type SearchParams = {
  friendId?: string;
};

export default function Edit() {
  const { friendId } = useLocalSearchParams<SearchParams>();
  const [loading, setLoading] = useState(false);
  const addFriend = useContactFriendsStore((s) => s.addFriend);
  const updateFriend = useContactFriendsStore((s) => s.updateFriend);
  const friends = useContactFriendsStore((s) => s.friends);
  const log = useContactFriendsStore((s) => s.log);
  const friend = friends?.find((f) => friendId && f.id === Number(friendId));
  const isNewFriend = friend == null;

  const initialSelectedIndex = Math.max(
    frequencyOptions.findIndex((f) => f === friend?.frequency),
    0
  );

  const [name, setName] = useState(friend?.name ?? "");
  const [selectedFrequency, setSelectedFrequency] =
    useState(initialSelectedIndex);
  const [avatar, setAvatar] = useState<string | null>(friend?.avatar ?? null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (result.canceled) {
      return;
    }

    const resizedImage = await ImageManipulator.manipulateAsync(
      result.assets[0].uri,
      [{ resize: { width: 400 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );

    setAvatar(resizedImage.base64 ?? null);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Toast.show({
        type: "error",
        text1: "Name is required",
        text2: "Please enter a friend's name",
      });
      return;
    }

    setLoading(true);
    const frequency = frequencyOptions[selectedFrequency];

    try {
      if (friend) {
        await updateFriend({
          id: friend.id,
          name,
          frequency,
          avatar,
          latest_date: friend.latest_date,
        });
        Toast.show({
          type: "success",
          text1: "Friend updated",
          text2: `${name} has been updated`,
        });
      } else {
        await addFriend({ name, frequency, avatar });
        Toast.show({
          type: "success",
          text1: "Friend added",
          text2: `${name} has been added to your friends`,
        });
      }
      router.back();
    } catch (e) {
      log({ e });
      Toast.show({
        type: "error",
        text1: "Failed to save friend",
        text2: e instanceof Error ? e.message : "An error occurred",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.layout}>
      <Stack.Screen
        options={{
          title: isNewFriend ? "Add new friend" : "Edit friend",
          headerShown: true,
        }}
      />
      <Input
        label="Name"
        leftIcon={{ type: "ionicon", name: "person-circle" }}
        onChangeText={(text) => setName(text)}
        value={name}
        autoFocus
        placeholder="John Doe"
        autoCapitalize="words"
      />
      <ButtonGroup
        buttons={frequencyValues}
        selectedIndex={selectedFrequency}
        onPress={(value) => {
          setSelectedFrequency(value);
        }}
        containerStyle={{ marginBottom: 20 }}
      />
      <View style={styles.avatarPreview}>
        <Image
          style={styles.avatar}
          onPress={pickImage}
          source={{
            uri: avatar
              ? `data:image/jpeg;base64,${avatar}`
              : "https://placehold.co/200/png",
          }}
        />
      </View>
      <Button loading={loading} onPress={handleSave} style={styles.saveButton}>
        Save
      </Button>
    </View>
  );
}

const screenWidth = Dimensions.get("window").width;

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    height: screenWidth / 2,
    width: screenWidth / 2,
  },
  avatarPreview: {
    alignItems: "center",
  },
  saveButton: {
    width: "100%",
  },
  layout: {
    gap: 30,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    marginTop: 20,
  },
});

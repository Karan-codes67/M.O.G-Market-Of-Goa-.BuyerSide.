import { useState, useEffect } from "react";
import {
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, local } from "../firebase";
import Login from "../Login";
import Market from "../Market";
import { s } from "../ui";
export default function Index() {
  const [user, setUser] = useState<User | null>(),
    [hold, setHold] = useState(false);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return (
    <SafeAreaView style={s.page}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {local && (
          <Text
            style={[
              s.label,
              { textAlign: "center", padding: 5, backgroundColor: "#ffe0ea" },
            ]}
          >
            LOCAL PREVIEW · TEST DATA
          </Text>
        )}
        {user === undefined ? (
          <ActivityIndicator />
        ) : user && !hold ? (
          <Market key={user.uid} user={user} />
        ) : (
          <Login hold={setHold} />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

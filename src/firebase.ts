import { initializeApp } from "firebase/app";
import { connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { firebaseConfig } from "./config";
import { Platform } from "react-native";
import { createAuth } from "./persistence";
export const local = __DEV__ && process.env.EXPO_PUBLIC_LOCAL === "1";
const app = initializeApp(
  local
    ? { projectId: "demo-mog", apiKey: "demo-key", appId: "demo-mog" }
    : firebaseConfig,
);
export const auth = createAuth(app);
export const db = getFirestore(app);
if (local) {
  const host = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
  connectAuthEmulator(auth, "http://" + host + ":9099", {
    disableWarnings: true,
  });
  connectFirestoreEmulator(db, host, 8085);
}

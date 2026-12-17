import type { FirebaseApp } from "firebase/app";
// @ts-ignore Firebase exports persistence only in its React Native entry point
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
export function createAuth(app: FirebaseApp) {
  return initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

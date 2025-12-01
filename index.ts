//DO NOT REMOVE THIS CODE
// Project ID logging only in development
if (__DEV__) {
  console.log("[index] Project ID is: ", process.env.EXPO_PUBLIC_VIBECODE_PROJECT_ID);
}
import "./global.css";
import "react-native-get-random-values";
import { LogBox } from "react-native";
LogBox.ignoreLogs(["Expo AV has been deprecated", "Disconnected from Metro"]);

import { registerRootComponent } from "expo";
import App from "./App";

// Conditionally initialize Sentry to avoid Hermes runtime errors
if (!__DEV__ || process.env.EXPO_PUBLIC_SENTRY_ENABLE_IN_DEV) {
  try {
    const Sentry = require("@sentry/react-native");
    Sentry.init({
      dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
      debug: __DEV__,
      tracesSampleRate: 1.0,
      integrations: [
        Sentry.reactNavigationIntegration(),
      ],
      beforeSend(event: any) {
        if (__DEV__ && !process.env.EXPO_PUBLIC_SENTRY_ENABLE_IN_DEV) {
          return null;
        }
        return event;
      },
    });
  } catch (error) {
    if (__DEV__) {
      console.warn("Failed to initialize Sentry:", error);
    }
  }
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);

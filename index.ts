//DO NOT REMOVE THIS CODE
// Project ID logging only in development
if (__DEV__) {
  console.log("[index] Project ID is: ", process.env.EXPO_PUBLIC_VIBECODE_PROJECT_ID);
}
import "./global.css";
import "react-native-get-random-values";
import { LogBox } from "react-native";
LogBox.ignoreLogs(["Expo AV has been deprecated", "Disconnected from Metro"]);

import * as Sentry from "@sentry/react-native";
import { PostHog } from "posthog-react-native";
import { registerRootComponent } from "expo";

import App from "./App";

// Initialize PostHog
export const posthog = new PostHog(
  process.env.EXPO_PUBLIC_POSTHOG_API_KEY || "",
  {
    host: process.env.EXPO_PUBLIC_POSTHOG_HOST || "https://app.posthog.com",
  }
);

// Initialize Sentry
Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  debug: __DEV__, // Enable debug mode in development
  tracesSampleRate: 1.0, // Adjust this to control performance monitoring sample rate
  integrations: [
    Sentry.reactNavigationIntegration(),
  ],
  beforeSend(event) {
    // Don't send events in development unless explicitly enabled
    if (__DEV__ && !process.env.EXPO_PUBLIC_SENTRY_ENABLE_IN_DEV) {
      return null;
    }
    return event;
  },
});

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(Sentry.wrap(App));

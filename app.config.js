export default ({ config }) => {
  const isProduction = process.env.EAS_BUILD_PROFILE === 'production';

  return {
    expo: {
      name: "SEEK",
      slug: "seek-app",
      scheme: "seekapp",
      version: "1.0.0",
      orientation: "portrait",
      userInterfaceStyle: "light",
      newArchEnabled: true,
      description: "SEEK is your spiritual companion for daily devotionals, prayer calls, and personal reflection. Join a community of faith through guided fasting programs, journaling, and live prayer sessions.",
      primaryColor: "#D1FF43",
      privacy: "public",
      privacyPolicyUrl: "https://seek.alfredstreet.org/privacy-policy/",
      termsOfServiceUrl: "https://seek.alfredstreet.org/terms-of-service/",
      icon: "./assets/icon.png",
      splash: {
        image: "./assets/splash.png",
        resizeMode: "contain",
        backgroundColor: "#000000"
      },
      notification: {
        icon: "./assets/notification-icon.png",
        color: "#D1FF43"
      },
      ios: {
        supportsTablet: true,
        bundleIdentifier: "com.alfredstreet.seek",
        associatedDomains: [
          "applinks:seekapp.com"
        ],
        infoPlist: {
          NSPhotoLibraryUsageDescription: "SEEK needs access to your photo library to allow you to upload and update your profile picture.",
          NSCameraUsageDescription: "SEEK needs access to your camera to allow you to take and upload profile pictures.",
          NSMicrophoneUsageDescription: "SEEK may need microphone access for future audio features in prayer sessions.",
          NSUserTrackingUsageDescription: "This allows SEEK to provide you with personalized content and improve your experience. Your privacy is important to us.",
          UIBackgroundModes: ["audio", "remote-notification"],
          NSCalendarsUsageDescription: "SEEK would like to add prayer call reminders to your calendar.",
          NSRemindersUsageDescription: "SEEK would like to create reminders for your daily devotionals and fasting schedule."
        },
        config: {
          usesNonExemptEncryption: false
        }
      },
      android: {
        edgeToEdgeEnabled: true,
        package: "com.seekapp.seek",
        versionCode: 1,
        permissions: [
          "NOTIFICATIONS",
          "READ_EXTERNAL_STORAGE",
          "WRITE_EXTERNAL_STORAGE",
          "CAMERA",
          "READ_MEDIA_IMAGES"
        ],
        adaptiveIcon: {
          foregroundImage: "./assets/adaptive-icon.png",
          backgroundColor: "#000000"
        },
        intentFilters: [
          {
            action: "VIEW",
            data: [
              {
                scheme: "seekapp"
              }
            ],
            category: [
              "BROWSABLE",
              "DEFAULT"
            ]
          }
        ]
      },
      plugins: [
        [
          "expo-notifications",
          {
            icon: "./assets/notification-icon.png",
            color: "#D1FF43",
            sounds: []
          }
        ],
        "@sentry/react-native/expo"
      ],
      extra: {
        eas: {
          projectId: "dd9866ee-3f32-48d8-b3b3-b58ba1a9dcd7"
        },
        // In production, these will come from EAS secrets
        // In development, they come from .env file
        vibecodeOpenAIKey: isProduction
          ? process.env.VIBECODE_OPENAI_API_KEY
          : process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY,
        vibecodeAnthropicKey: isProduction
          ? process.env.VIBECODE_ANTHROPIC_API_KEY
          : process.env.EXPO_PUBLIC_VIBECODE_ANTHROPIC_API_KEY,
        vibecodeGrokKey: isProduction
          ? process.env.VIBECODE_GROK_API_KEY
          : process.env.EXPO_PUBLIC_VIBECODE_GROK_API_KEY,
        vibecodeGoogleKey: isProduction
          ? process.env.VIBECODE_GOOGLE_API_KEY
          : process.env.EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY,
        vibecodeElevenlabsKey: isProduction
          ? process.env.VIBECODE_ELEVENLABS_API_KEY
          : process.env.EXPO_PUBLIC_VIBECODE_ELEVENLABS_API_KEY,
        supabaseUrl: isProduction
          ? process.env.SUPABASE_URL
          : process.env.EXPO_PUBLIC_SUPABASE_URL,
        supabaseAnonKey: isProduction
          ? process.env.SUPABASE_ANON_KEY
          : process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
        sentryDsn: isProduction
          ? process.env.SENTRY_DSN
          : process.env.EXPO_PUBLIC_SENTRY_DSN,
        sentryEnableInDev: process.env.EXPO_PUBLIC_SENTRY_ENABLE_IN_DEV === 'true',
        posthogApiKey: isProduction
          ? process.env.POSTHOG_API_KEY
          : process.env.EXPO_PUBLIC_POSTHOG_API_KEY,
        posthogHost: isProduction
          ? process.env.POSTHOG_HOST
          : process.env.EXPO_PUBLIC_POSTHOG_HOST,
      }
    }
  };
};

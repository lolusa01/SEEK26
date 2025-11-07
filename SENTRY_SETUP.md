# Sentry Error Tracking Setup

This app uses Sentry for error tracking and performance monitoring.

## Setup Instructions

### 1. Create a Sentry Account
1. Go to https://sentry.io and create an account (or sign in)
2. Create a new project and select "React Native" as the platform
3. Copy your DSN (Data Source Name) - it looks like: `https://xxxxx@xxxxx.ingest.sentry.io/xxxxx`

### 2. Add Environment Variables
Add the following to your `.env` file or through the Vibecode ENV tab:

```
EXPO_PUBLIC_SENTRY_DSN=your-sentry-dsn-here
```

Optional: If you want to enable Sentry in development mode:
```
EXPO_PUBLIC_SENTRY_ENABLE_IN_DEV=true
```

### 3. Update app.json (for production builds)
In `app.json`, update the Sentry configuration with your organization and project slugs:

```json
"hooks": {
  "postPublish": [
    {
      "file": "sentry-expo/upload-sourcemaps",
      "config": {
        "organization": "your-org-slug",
        "project": "your-project-slug"
      }
    }
  ]
}
```

### 4. Test Sentry Integration

You can test Sentry by triggering an error:

```typescript
import * as Sentry from "@sentry/react-native";

// Trigger a test error
throw new Error("This is a test error for Sentry");

// Or capture a message
Sentry.captureMessage("Test message from the app");

// Or capture an exception
try {
  // some code
} catch (error) {
  Sentry.captureException(error);
}
```

## Features Enabled

- **Error Tracking**: Automatically captures JavaScript errors and native crashes
- **Performance Monitoring**: Tracks app performance with `tracesSampleRate: 1.0` (100% of transactions)
- **React Navigation Integration**: Tracks screen navigation
- **Development Mode**: Errors are not sent to Sentry in development unless `EXPO_PUBLIC_SENTRY_ENABLE_IN_DEV=true`
- **Debug Mode**: Enabled in development for easier debugging

## Usage in Code

### Capture Exceptions
```typescript
import * as Sentry from "@sentry/react-native";

try {
  // Your code
} catch (error) {
  Sentry.captureException(error);
}
```

### Capture Messages
```typescript
Sentry.captureMessage("Something went wrong", "error");
```

### Add Context
```typescript
Sentry.setUser({ id: userId, email: userEmail });
Sentry.setTag("page", "checkout");
Sentry.setContext("character", { name: "Mighty Fighter" });
```

### Breadcrumbs
Breadcrumbs are automatically captured for:
- Navigation events
- Console logs
- Network requests
- User interactions

## Configuration Options

In `index.ts`, you can adjust:

- `tracesSampleRate`: Set to a value between 0 and 1 to control what percentage of transactions are sent to Sentry
- `debug`: Enable/disable debug mode
- `integrations`: Add or remove integrations

## Production Considerations

1. **Source Maps**: For production builds, you'll want to upload source maps so Sentry can show readable stack traces
2. **Sample Rate**: Consider reducing `tracesSampleRate` in production to reduce data costs
3. **Sensitive Data**: Use `beforeSend` to filter out sensitive information before sending to Sentry
4. **Environment**: Set different DSNs for development, staging, and production environments

## Resources

- [Sentry React Native Docs](https://docs.sentry.io/platforms/react-native/)
- [Sentry Expo Guide](https://docs.sentry.io/platforms/react-native/guides/expo/)
- [Performance Monitoring](https://docs.sentry.io/platforms/react-native/performance/)

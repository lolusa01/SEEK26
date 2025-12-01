# Required Assets for Production Build

Before building your app for production, you need to create these image assets:

## Required Images

### 1. App Icon (`icon.png`)
- **Size**: 1024x1024 pixels
- **Format**: PNG with transparency
- **Purpose**: Main app icon shown on home screen
- **Note**: Will be automatically resized for different devices

### 2. Adaptive Icon (`adaptive-icon.png`)
- **Size**: 1024x1024 pixels
- **Format**: PNG with transparency
- **Purpose**: Android adaptive icon (foreground layer)
- **Design**: Keep important content in center 66% (safe zone)

### 3. Notification Icon (`notification-icon.png`)
- **Size**: 96x96 pixels (or larger, will be scaled down)
- **Format**: PNG with transparency
- **Purpose**: Icon shown in notification tray
- **Color**: Should be white/light color on transparent background
- **Note**: Keep it simple - intricate details won't show at small size

### 4. Splash Screen (`splash.png`) - Optional but Recommended
- **Size**: 1284x2778 pixels (iPhone 14 Pro Max resolution)
- **Format**: PNG
- **Purpose**: Loading screen shown when app launches
- **Background**: Should match your brand

## How to Create These Assets

**Using Vibecode:**
1. Go to the **IMAGES tab** in the Vibecode app
2. Generate or upload your app icon designs
3. Download them and place in the `/assets/` folder

**Tips:**
- Use consistent branding across all icons
- Test icons on both light and dark backgrounds
- Avoid small text or intricate details in icons
- Make sure notification icon has good contrast

## Current Status
- [ ] icon.png created
- [ ] adaptive-icon.png created
- [ ] notification-icon.png created
- [ ] splash.png created (optional)

Once all assets are ready, you can proceed with EAS Build.

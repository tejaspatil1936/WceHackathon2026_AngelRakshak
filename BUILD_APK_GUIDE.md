# 📱 Build Sahayya APK Locally - Complete Guide

## 🔧 Prerequisites (One-time setup)

### 1. Install Android Studio
1. Download from: https://developer.android.com/studio
2. Install Android Studio
3. Open Android Studio → More Actions → SDK Manager
4. Install latest Android SDK (API 33 or 34)
5. Install Android SDK Build-Tools
6. Install Android SDK Platform-Tools

### 2. Install Java JDK
1. Download JDK 17: https://adoptium.net/
2. Install and set JAVA_HOME environment variable

### 3. Set Environment Variables
Add to your system PATH:
- `ANDROID_HOME` = path to Android SDK (usually `~/Android/Sdk` or `C:\Users\YourName\AppData\Local\Android\Sdk`)
- `JAVA_HOME` = path to JDK installation

## 🚀 Build APK Steps

### Step 1: Build Web App
```bash
cd women-safety-app
npm run build
```

### Step 2: Sync with Android
```bash
npx cap sync android
```

### Step 3: Open in Android Studio
```bash
npx cap open android
```

### Step 4: Build APK in Android Studio
1. Android Studio will open your project
2. Wait for Gradle sync to complete
3. Go to **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
4. Wait for build to complete
5. Click "locate" to find your APK file

## 📍 APK Location
Your APK will be at:
```
women-safety-app/android/app/build/outputs/apk/debug/app-debug.apk
```

## ⚡ Quick Commands (After setup)

### Build and Open Android Studio:
```bash
npm run cap:android
```

### Build and Run on Connected Device:
```bash
npm run cap:run:android
```

### Just Build Web + Sync:
```bash
npm run cap:build
```

## 📱 Install APK on Phone

### Method 1: USB Debugging
1. Enable Developer Options on phone
2. Enable USB Debugging
3. Connect phone to computer
4. Run: `adb install app-debug.apk`

### Method 2: Direct Transfer
1. Copy APK file to phone
2. Open file manager on phone
3. Tap APK file
4. Allow "Install from unknown sources"
5. Install the app

## 🔧 Troubleshooting

### If Gradle sync fails:
```bash
cd android
./gradlew clean
./gradlew build
```

### If build fails:
1. Check Android SDK is installed
2. Check JAVA_HOME is set correctly
3. Try: `npx cap doctor` to diagnose issues

### If app crashes on phone:
1. Check permissions in Android settings
2. Enable location services
3. Check browser console for errors

## 📋 Build Variants

### Debug APK (for testing):
- Larger file size
- Includes debugging info
- Default build

### Release APK (for distribution):
1. In Android Studio: **Build** → **Generate Signed Bundle / APK**
2. Create keystore (first time only)
3. Build release APK
4. Smaller file size, optimized

## 🎯 Quick Start (If everything is set up):

```bash
# 1. Build web app
npm run build

# 2. Sync and open Android Studio
npm run cap:android

# 3. In Android Studio: Build → Build APK(s)

# 4. Find APK at: android/app/build/outputs/apk/debug/app-debug.apk
```

## 📱 Expected APK Size
- Debug APK: ~15-25 MB
- Release APK: ~8-15 MB

Your Sahayya women's safety app will be ready to install on any Android device! 🎉
#!/bin/bash

echo "========================================"
echo "    Building Sahayya APK"
echo "========================================"

echo "Step 1: Building web app..."
npm run build

echo "Step 2: Syncing with Android..."
npx cap sync android

echo "Step 3: Opening Android Studio..."
echo "Please build APK in Android Studio:"
echo "1. Wait for Gradle sync"
echo "2. Build -> Build Bundle(s) / APK(s) -> Build APK(s)"
echo "3. APK will be at: android/app/build/outputs/apk/debug/app-debug.apk"

npx cap open android
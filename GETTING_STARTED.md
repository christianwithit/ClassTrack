# Getting Started with ClassTrack

This guide will help you get ClassTrack up and running on your device.

## Prerequisites

Before you begin, ensure you have:

- **Node.js** (version 16 or higher)
- **npm** or **yarn** package manager
- **Expo Go** app installed on your mobile device
  - [Android - Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
  - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

## Installation Steps

### 1. Navigate to Project Directory

```bash
cd ClassTrack
```

### 2. Install Dependencies

The dependencies are already installed, but if you need to reinstall:

```bash
npm install
```

### 3. Start the Development Server

```bash
npx expo start
```

This will start the Expo development server and display a QR code in your terminal.

### 4. Run on Your Device

#### Option A: Using Expo Go (Recommended for Testing)

1. Open the **Expo Go** app on your phone
2. **Android**: Tap "Scan QR Code" and scan the QR code from your terminal
3. **iOS**: Open the Camera app and scan the QR code

The app will load on your device!

#### Option B: Using Android Emulator

```bash
npx expo start --android
```

#### Option C: Using iOS Simulator (macOS only)

```bash
npx expo start --ios
```

## First Time Setup

When you first open the app:

1. The app will automatically create a local SQLite database
2. A default user profile will be created
3. You'll see the Dashboard with empty states

## Adding Your First Data

### Add a Timetable Entry

1. Go to the **Timetable** tab
2. Tap the **+ Add** button
3. Fill in:
   - Course code (e.g., CS101)
   - Course name (e.g., Introduction to Programming)
   - Day of week
   - Start and end time
   - Venue
   - Instructor (optional)

### Add an Assignment

1. Go to the **Assignments** tab
2. Tap the **+ Add** button
3. Fill in:
   - Title
   - Course code
   - Due date and time
   - Priority (Low/Medium/High)
   - Description (optional)

## Features Overview

### 📊 Dashboard
- View today's schedule
- See upcoming assignments
- Quick overview of your day

### 📅 Timetable
- Weekly class schedule
- Color-coded courses
- Venue and instructor information

### 📝 Assignments
- Track all your assignments
- Priority and status indicators
- Due date reminders

### 👥 Groups
- Create group projects
- Assign tasks to members
- Collaborate with classmates

### 👤 Profile
- Manage your information
- Toggle notifications
- Enable/disable cloud sync

## Offline Mode

ClassTrack works **completely offline** by default:

- All data is stored locally on your device
- No internet connection required
- Your data stays private

## Enabling Cloud Sync (Optional)

To enable cloud backup and sync:

1. Set up a Firebase project (see Firebase Setup guide)
2. Add your Firebase credentials to `.env` file
3. Go to **Profile** → Toggle **Cloud Sync**

## Troubleshooting

### App won't load on Expo Go

- Make sure your phone and computer are on the same WiFi network
- Try restarting the Expo development server
- Clear Expo Go cache: Settings → Clear cache

### Database errors

- The app will automatically initialize the database
- If issues persist, try uninstalling and reinstalling the app

### QR code not scanning

- Ensure good lighting
- Try typing the URL manually (shown in terminal)
- Use the "Enter URL manually" option in Expo Go

## Development Commands

```bash
# Start development server
npx expo start

# Start with cache cleared
npx expo start --clear

# Run on Android
npx expo start --android

# Run on iOS (macOS only)
npx expo start --ios

# Run on web browser
npx expo start --web
```

## Project Structure Quick Reference

```
src/
├── screens/         # Main app screens
├── components/      # Reusable UI components
├── stores/          # State management (Zustand)
├── services/        # Database & Firebase services
├── models/          # TypeScript types
├── navigation/      # Navigation setup
└── constants/       # Colors, config, etc.
```

## Next Steps

1. **Customize your profile** - Add your university and program
2. **Import your timetable** - Add all your classes
3. **Track assignments** - Never miss a deadline
4. **Create groups** - Collaborate on projects
5. **Enable notifications** - Get timely reminders

## Need Help?

- Check the main [README.md](./README.md) for detailed documentation
- Review the [Software Design Document](./SDD.md) for architecture details
- Open an issue on GitHub for bugs or feature requests

## Tips for Best Experience

- **Add classes early** - Set up your timetable at the start of semester
- **Use priorities** - Mark urgent assignments as high priority
- **Enable notifications** - Get reminders before deadlines
- **Regular sync** - If using cloud sync, ensure regular internet connection
- **Backup data** - Enable cloud sync for automatic backups

---

**Happy organizing! 🎓📚**

# ClassTrack - Quick Start Guide

Get ClassTrack running in **under 5 minutes**! 🚀

## Step 1: Start the App (30 seconds)

Open your terminal in the ClassTrack folder and run:

```bash
npx expo start
```

You'll see a QR code appear in your terminal.

## Step 2: Open on Your Phone (1 minute)

### Android
1. Open **Expo Go** app
2. Tap **"Scan QR Code"**
3. Point camera at the QR code in your terminal

### iOS
1. Open the **Camera** app
2. Point at the QR code
3. Tap the notification that appears

**First time?** Download Expo Go:
- [Android - Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
- [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

## Step 3: Explore the App (2 minutes)

The app will load with 5 tabs at the bottom:

### 🏠 Dashboard
- Shows today's schedule and upcoming assignments
- Currently empty (you haven't added data yet)

### 📅 Timetable
- Your weekly class schedule
- Tap **+ Add** to add a class (form coming soon)

### 📝 Assignments
- Track your assignments and deadlines
- Tap **+ Add** to add an assignment (form coming soon)

### 👥 Groups
- Collaborate on group projects
- Feature placeholder (coming soon)

### 👤 Profile
- View your profile
- Toggle notifications and cloud sync
- Edit your information

## What Works Right Now?

✅ **Navigation** - All screens are accessible  
✅ **Database** - SQLite initializes automatically  
✅ **User Profile** - Default user created  
✅ **Settings** - Toggle switches work  
✅ **Offline Mode** - Everything works without internet

## What's Coming Next?

🚧 **Add/Edit Forms** - Currently the + buttons don't open forms  
🚧 **Notifications** - Reminder system  
🚧 **Cloud Sync** - Firebase integration  
🚧 **Group Features** - Full collaboration tools

## Quick Test

Want to see the app with sample data? You can manually add data through the database:

1. The app creates a SQLite database on first launch
2. Data will persist between app restarts
3. Uninstall the app to reset the database

## Troubleshooting

### App won't load?
- Ensure phone and computer are on the **same WiFi**
- Try restarting: Press `r` in terminal

### QR code won't scan?
- Look for the URL in terminal (like `exp://192.168.x.x:8081`)
- Type it manually in Expo Go

### White screen?
- Check terminal for errors
- Try: `npx expo start --clear`

## Development Mode

While the app is running, you can:

- **Reload**: Shake your phone or press `r` in terminal
- **Debug**: Press `m` in terminal for dev menu
- **Inspect**: Press `j` in terminal for Chrome DevTools

## Next Steps

1. ✅ **You're running the app!**
2. 📖 Read [GETTING_STARTED.md](./GETTING_STARTED.md) for detailed setup
3. 📊 Check [PROJECT_STATUS.md](./PROJECT_STATUS.md) for development progress
4. 🔨 Start building features!

---

**Need help?** Check the main [README.md](./README.md) or open an issue on GitHub.

**Happy coding! 🎓**

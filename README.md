# ClassTrack

A mobile-first, offline-first student organization app for university students in Uganda/East Africa. Built with React Native and Expo.

## Features

- 📅 **Weekly Timetable Management** - Create and manage your class schedule
- 📝 **Assignment Tracking** - Track assignments with smart reminders
- 👥 **Group Projects** - Collaborate on group tasks
- 🔄 **Offline-First** - Works seamlessly without internet
- ☁️ **Cloud Sync** - Optional Firebase sync for backups

## Tech Stack

- **Frontend**: React Native + Expo
- **Database**: SQLite (expo-sqlite)
- **State Management**: Zustand
- **Navigation**: React Navigation
- **Cloud**: Firebase (Auth + Firestore)
- **Language**: TypeScript

## Project Structure

```
ClassTrack/
├── src/
│   ├── components/         # Reusable UI components
│   ├── screens/            # Main app screens
│   ├── services/
│   │   ├── database/       # SQLite setup & repositories
│   │   ├── firebase/       # Firebase integration
│   │   └── notifications/  # Notification service
│   ├── stores/             # Zustand state stores
│   ├── models/             # TypeScript types/interfaces
│   ├── navigation/         # Navigation configuration
│   ├── constants/          # App constants & config
│   ├── utils/              # Helper functions
│   └── hooks/              # Custom React hooks
├── assets/                 # Images, fonts, etc.
├── App.tsx                 # App entry point
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your mobile device

### Installation

1. **Clone the repository**
   ```bash
   cd ClassTrack
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on your device**
   - Scan the QR code with Expo Go (Android) or Camera app (iOS)
   - Or press `a` for Android emulator, `i` for iOS simulator

## Database Schema

### Core Tables

- **users** - User profile and preferences
- **timetable_entries** - Class schedule entries
- **assignments** - Assignment tracking
- **groups** - Group project information
- **group_tasks** - Tasks within group projects
- **course_templates** - Pre-defined course templates
- **sync_queue** - Offline sync queue

## State Management

The app uses Zustand for state management with the following stores:

- **userStore** - User profile and authentication
- **timetableStore** - Timetable entries
- **assignmentStore** - Assignments and tasks

## Development Roadmap

### Phase 1: MVP (Current)
- [x] Project setup and architecture
- [x] Database schema and repositories
- [x] Basic UI screens (Dashboard, Timetable, Assignments, Groups, Profile)
- [x] State management setup
- [ ] CRUD operations for timetable entries
- [ ] CRUD operations for assignments
- [ ] Local notifications

### Phase 2: Cloud Sync
- [ ] Firebase authentication
- [ ] Firestore sync engine
- [ ] Conflict resolution
- [ ] Course templates

### Phase 3: Collaboration
- [ ] Group project creation
- [ ] Task assignment
- [ ] Invite system
- [ ] Real-time updates

### Phase 4: Polish
- [ ] GPA tracker
- [ ] Analytics dashboard
- [ ] Dark mode
- [ ] Export/import data

## Firebase Configuration (Optional)

To enable cloud sync, create a `.env` file:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - See LICENSE file for details

## Contact

For questions or support, please open an issue on GitHub.

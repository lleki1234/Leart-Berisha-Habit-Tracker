# Daily Habits

A mobile habit tracking application built with React Native and Expo, featuring cloud sync with Supabase, push notifications, and GPS location support.

## Features

- **Habit Management**: Create, edit, and delete daily habits with customizable categories
- **Streak Tracking**: Automatic tracking of current and best streaks for each habit
- **Analytics Dashboard**: Visual weekly progress chart and completion statistics
- **7 Habit Categories**: Health, Work, Learning, Fitness, Mindfulness, Social, and Other - each with unique colors and icons
- **Cloud Sync**: Supabase integration for secure cloud storage of habits and user data
- **User Authentication**: Email/password signup and login
- **Profile Images**: Upload and store profile photos in Supabase Storage
- **Push Notifications**: Daily reminder notifications with customizable times
- **Location Support**: GPS-based location detection for habits with reverse geocoding
- **GitHub Integration**: Connected repository for version control

## Tech Stack

### Frontend
- **Framework**: React Native with Expo SDK 54
- **Navigation**: React Navigation 7+ with Native Stack
- **State Management**: React Context API
- **Animations**: React Native Reanimated
- **Styling**: Custom theme system with light/dark mode support

### Backend
- **Server**: Express.js with TypeScript
- **Database**: PostgreSQL via Supabase
- **ORM**: Drizzle ORM
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage for profile images

## Project Structure

```
daily-habits/
├── client/                    # React Native Expo app
│   ├── App.tsx               # App entry point
│   ├── components/           # Reusable UI components
│   │   ├── Card.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── FloatingActionButton.tsx
│   │   ├── HabitCard.tsx
│   │   ├── HeaderTitle.tsx
│   │   ├── KeyboardAwareScrollViewCompat.tsx
│   │   ├── MapPicker.tsx
│   │   ├── StatsCard.tsx
│   │   ├── ThemedText.tsx
│   │   ├── ThemedView.tsx
│   │   └── WeeklyChart.tsx
│   ├── constants/            # Theme and design tokens
│   │   └── theme.ts
│   ├── contexts/             # React Context providers
│   │   ├── AuthContext.tsx
│   │   └── HabitContext.tsx
│   ├── hooks/                # Custom React hooks
│   │   ├── useColorScheme.ts
│   │   ├── useScreenOptions.ts
│   │   └── useTheme.ts
│   ├── lib/                  # Utility libraries
│   │   └── supabase.ts
│   ├── navigation/           # Navigation configuration
│   │   └── RootStackNavigator.tsx
│   └── screens/              # App screens
│       ├── AddHabitScreen.tsx
│       ├── AuthScreen.tsx
│       ├── HabitDetailScreen.tsx
│       ├── HomeScreen.tsx
│       └── ProfileScreen.tsx
├── server/                   # Express backend
│   ├── index.ts             # Server entry point
│   ├── routes.ts            # API routes
│   ├── storage.ts           # Storage implementation
│   └── lib/
│       └── github.ts        # GitHub integration
├── shared/                   # Shared types and schemas
│   └── schema.ts            # Drizzle schema definitions
├── scripts/                  # Utility scripts
│   ├── push-to-github.ts
│   └── setup-supabase.ts
├── app.json                  # Expo configuration
├── package.json              # Dependencies
├── tsconfig.json            # TypeScript configuration
└── drizzle.config.ts        # Drizzle ORM configuration
```

## Getting Started

### Prerequisites
- Node.js 18+
- Expo Go app on your mobile device
- Supabase account and project

### Environment Variables
Create the following environment variables:
- `EXPO_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key

### Supabase Setup
Run the following SQL in your Supabase dashboard:

```sql
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);

-- User profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  avatar_type TEXT NOT NULL,
  notifications_enabled BOOLEAN DEFAULT false,
  profile_image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Habits table
CREATE TABLE IF NOT EXISTS habits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  habit_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  notes TEXT,
  location TEXT,
  location_data JSONB,
  completion_history JSONB,
  current_streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create storage bucket for profile images
-- (Do this in the Supabase Dashboard > Storage > Create bucket named 'profile-images')
```

### Running the App
1. Install dependencies: `npm install`
2. Start the development server: `npm run dev`
3. Scan the QR code with Expo Go to run on your device

## Development Notes

### Push Notifications
- Notifications work on physical devices via Expo Go
- Web platform shows a fallback message

### Location Features
- GPS location uses expo-location for permissions and reverse geocoding
- Interactive map picker requires a development build (not available in Expo Go)
- Use the "Current Location" button for GPS-based location detection

### GitHub Repository
Connected to: https://github.com/lleki1234/daily-habits-app

## License
MIT

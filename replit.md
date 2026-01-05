# Daily Habits

## Overview

Daily Habits is a single-user, locally-stored mobile habit tracking application built with React Native and Expo. The app allows users to create, manage, and track daily habits with advanced features including streak tracking, analytics dashboard, habit categories with color coding, and completion history. It's designed as a personal utility app with no authentication required - all data persists locally on the device.

## Recent Changes (January 2026)

- Extended habit data model with categories, completion history, streaks, and notes
- Added analytics dashboard with stats cards showing completion rate and longest streak
- Added weekly progress chart with animated bars
- Created HabitDetail screen for viewing statistics and editing habits
- Implemented 7 habit categories with unique colors and icons
- Enhanced UI with collapsible completed section and visual polish
- Upgraded ProfileScreen with achievements display and avatar selection
- **Supabase Integration**: Added Supabase client for cloud storage of profile images
- **GitHub Connection**: Connected to GitHub for code repository management

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54
- **Navigation**: React Navigation with Native Stack navigator (stack-only, no tabs)
- **State Management**: React Context API for habit data (`HabitContext`)
- **Local Storage**: AsyncStorage for persisting habits and user preferences
- **Animations**: React Native Reanimated for smooth UI animations
- **Theming**: Custom theme system with light/dark mode support via `useColorScheme`

### Screen Structure
1. **HomeScreen** - Main dashboard with stats cards, weekly progress chart, habits list with FlatList, collapsible completed section, and floating action button
2. **AddHabitScreen** - Modal for creating new habits with category selection and suggested presets
3. **HabitDetailScreen** - Modal for viewing habit statistics (days completed, streaks) and editing habit properties
4. **ProfileScreen** - Modal for user settings including achievements display, avatar selection, and notification toggle

### Component Architecture
- Reusable themed components (`ThemedText`, `ThemedView`, `Card`)
- Custom `HabitCard` component with category color coding, streak display, toggle and delete functionality
- `StatsCard` for displaying analytics metrics (completion rate, streaks)
- `WeeklyChart` with animated progress bars for 7-day visualization
- `FloatingActionButton` for primary action
- `KeyboardAwareScrollViewCompat` for cross-platform keyboard handling
- `ErrorBoundary` with custom fallback for error handling

### Backend Architecture
- **Server**: Express.js with TypeScript
- **Purpose**: Primarily serves as a development server and API proxy
- **Storage**: In-memory storage implementation (`MemStorage`) with interface for future database integration
- **CORS**: Configured for Replit deployment domains

### Data Storage
- **Client-side**: AsyncStorage for habits and user profile
- **Server-side**: Drizzle ORM configured for PostgreSQL (schema exists but storage currently uses in-memory implementation)
- **Schema**: Basic users table defined in `shared/schema.ts` with Drizzle and Zod validation

### Design Patterns
- Path aliases (`@/` for client, `@shared/` for shared code)
- Separation of concerns between client and server directories
- Shared types and schemas in `/shared` directory
- Custom hooks for theme and screen options

## External Dependencies

### Core Libraries
- **Expo**: Mobile development platform and SDK
- **React Navigation**: Navigation framework with native-stack and elements packages
- **React Native Reanimated**: Animation library
- **React Native Gesture Handler**: Touch gesture support

### Data & State
- **@tanstack/react-query**: Async state management (available but context-based state currently used)
- **AsyncStorage**: Local persistence for React Native
- **Drizzle ORM**: Database toolkit with PostgreSQL dialect
- **Zod**: Schema validation

### Development & Build
- **TypeScript**: Type checking
- **tsx**: TypeScript execution for server
- **ESLint/Prettier**: Code formatting and linting
- **esbuild**: Server bundling for production

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations and schema management
# Daily Habits - Project Structure

## Directory Overview

```
daily-habits/
│
├── client/                          # React Native Expo Frontend
│   ├── App.tsx                      # Main app component with providers
│   │
│   ├── components/                  # Reusable UI Components
│   │   ├── Card.tsx                 # Styled card container
│   │   ├── ErrorBoundary.tsx        # Error boundary wrapper
│   │   ├── ErrorFallback.tsx        # Error fallback UI
│   │   ├── FloatingActionButton.tsx # FAB for adding habits
│   │   ├── HabitCard.tsx            # Individual habit display
│   │   ├── HeaderTitle.tsx          # Custom header with app branding
│   │   ├── KeyboardAwareScrollViewCompat.tsx # Keyboard handling
│   │   ├── MapPicker.tsx            # Location picker component
│   │   ├── StatsCard.tsx            # Statistics display card
│   │   ├── ThemedText.tsx           # Theme-aware text component
│   │   ├── ThemedView.tsx           # Theme-aware view component
│   │   └── WeeklyChart.tsx          # Weekly progress visualization
│   │
│   ├── constants/                   # App Constants
│   │   └── theme.ts                 # Colors, spacing, typography
│   │
│   ├── contexts/                    # React Context Providers
│   │   ├── AuthContext.tsx          # Authentication state management
│   │   └── HabitContext.tsx         # Habits state and CRUD operations
│   │
│   ├── hooks/                       # Custom React Hooks
│   │   ├── useColorScheme.ts        # Native color scheme detection
│   │   ├── useColorScheme.web.ts    # Web color scheme detection
│   │   ├── useScreenOptions.ts      # Navigation screen options
│   │   └── useTheme.ts              # Theme colors hook
│   │
│   ├── lib/                         # Utility Libraries
│   │   ├── query-client.ts          # React Query configuration
│   │   └── supabase.ts              # Supabase client and functions
│   │
│   ├── navigation/                  # Navigation Configuration
│   │   └── RootStackNavigator.tsx   # Main stack navigator
│   │
│   └── screens/                     # App Screens
│       ├── AddHabitScreen.tsx       # Create new habit modal
│       ├── AuthScreen.tsx           # Login/signup screen
│       ├── HabitDetailScreen.tsx    # View/edit habit details
│       ├── HomeScreen.tsx           # Main dashboard
│       └── ProfileScreen.tsx        # User settings and profile
│
├── server/                          # Express.js Backend
│   ├── index.ts                     # Server entry point
│   ├── routes.ts                    # API route definitions
│   ├── storage.ts                   # In-memory storage implementation
│   └── lib/
│       └── github.ts                # GitHub API integration
│
├── shared/                          # Shared Code
│   └── schema.ts                    # Drizzle ORM schema definitions
│
├── scripts/                         # Utility Scripts
│   ├── push-to-github.ts            # GitHub push automation
│   └── setup-supabase.ts            # Supabase initialization
│
├── assets/                          # Static Assets
│   ├── images/                      # App images and icons
│   └── fonts/                       # Custom fonts (if any)
│
├── attached_assets/                 # Generated Assets
│   ├── generated_images/            # AI-generated images
│   └── stock_images/                # Downloaded stock images
│
├── .expo/                           # Expo configuration (auto-generated)
│
├── node_modules/                    # Dependencies (auto-generated)
│
├── app.json                         # Expo app configuration
├── babel.config.js                  # Babel configuration
├── drizzle.config.ts               # Drizzle ORM configuration
├── metro.config.js                  # Metro bundler configuration
├── package.json                     # Project dependencies
├── package-lock.json                # Dependency lock file
├── tsconfig.json                    # TypeScript configuration
├── design_guidelines.md             # UI/UX design guidelines
├── replit.md                        # Project documentation
└── README.md                        # Project overview
```

## Key Files Explained

### Frontend (client/)

| File | Purpose |
|------|---------|
| `App.tsx` | Root component wrapping all providers (Auth, Habits, Navigation) |
| `contexts/AuthContext.tsx` | Manages user authentication state with Supabase |
| `contexts/HabitContext.tsx` | Manages habits CRUD, sync with cloud, local storage |
| `lib/supabase.ts` | Supabase client and database operations |
| `screens/HomeScreen.tsx` | Main dashboard with stats, chart, and habit list |
| `screens/AddHabitScreen.tsx` | Modal for creating habits with categories and location |
| `components/HabitCard.tsx` | Displays habit with toggle, streak, and category color |
| `components/WeeklyChart.tsx` | Animated bar chart for 7-day progress |

### Backend (server/)

| File | Purpose |
|------|---------|
| `index.ts` | Express server setup, CORS, static file serving |
| `routes.ts` | API endpoints for users and data |
| `storage.ts` | In-memory storage with IStorage interface |
| `lib/github.ts` | GitHub API client for repository operations |

### Shared (shared/)

| File | Purpose |
|------|---------|
| `schema.ts` | Drizzle ORM table definitions and Zod schemas |

## Data Flow

```
User Action
    │
    ▼
React Component (screens/)
    │
    ▼
Context Provider (contexts/)
    │
    ├──► AsyncStorage (local cache)
    │
    └──► Supabase Client (lib/supabase.ts)
            │
            ▼
        Supabase Cloud
        (PostgreSQL + Auth + Storage)
```

## State Management

1. **Authentication State**: `AuthContext` - Manages login/logout, user session
2. **Habit State**: `HabitContext` - CRUD operations, streak calculations, cloud sync
3. **Theme State**: `useTheme` hook - Light/dark mode based on system preference

## Navigation Structure

```
RootStackNavigator
├── Home (main screen)
├── AddHabit (modal)
├── HabitDetail (modal)
├── Profile (modal)
└── Auth (full screen - shown when not logged in)
```

# Daily Habit Tracker - Design Guidelines

## Architecture Decisions

### Authentication
**No authentication required** - This is a single-user, locally-stored utility app.

However, include a **Profile/Settings screen** accessible from the main screen header with:
- User-customizable avatar (provide 3 preset avatar options with minimalist, motivational aesthetics)
- Display name field (e.g., "Sarah's Habits")
- App preferences: Theme toggle (Light/Dark), Daily reminder notifications toggle

### Navigation Structure
**Stack-Only Navigation** (no tab bar for 2 screens)

Screens:
1. **Habits List** (Home/Root screen)
2. **Profile/Settings** (Modal, accessed via header button)
3. **Add Habit** (Modal, accessed via floating action button)

## Screen Specifications

### 1. Habits List Screen (Root)
**Purpose:** View and manage daily habit completion status

**Layout:**
- **Header:** 
  - Title: "Daily Habits" (left-aligned, bold)
  - Right button: Settings icon (Feather: "settings")
  - Background: Transparent, allowing content to scroll behind
- **Main Content:**
  - Root view: FlatList (scrollable)
  - Empty state: Centered message with encouraging icon and text
  - Floating Action Button (bottom-right): "+" icon to add new habit
- **Safe Area Insets:**
  - Top: headerHeight + Spacing.xl
  - Bottom: insets.bottom + Spacing.xl + 80 (space for FAB)

**Components:**
- Habit Card (for each list item):
  - Checkbox/toggle on the left
  - Habit name (text, with line-through when completed)
  - Optional delete button on the right (Feather: "x", subtle, only visible on press/hold)
  - Visual state: Completed habits show muted text color and line-through
  - Card has subtle background, rounded corners (12px), gentle padding
  - Press feedback: Slight opacity change (0.8) on touch

### 2. Add Habit Modal
**Purpose:** Create a new habit

**Layout:**
- **Header:**
  - Title: "New Habit" (centered)
  - Left button: "Cancel" (text button)
  - Right button: "Add" (text button, primary color, disabled if input empty)
- **Main Content:**
  - Root view: Scrollable form
  - Text input field with placeholder "e.g., Drink 8 glasses of water"
  - Suggested habits (optional): 3-4 common habit chips below input (e.g., "Exercise", "Meditate", "Read")
- **Safe Area Insets:**
  - Top: Spacing.xl
  - Bottom: insets.bottom + Spacing.xl

**Components:**
- Large text input with clear visual focus state
- Habit suggestion chips (optional, tappable to auto-fill)

### 3. Profile/Settings Screen
**Purpose:** Personalize app and configure preferences

**Layout:**
- **Header:**
  - Title: "Profile" (centered)
  - Left button: "Done" (text button)
- **Main Content:**
  - Root view: Scrollable form
  - Avatar selector (3 preset options in horizontal scroll)
  - Display name text input
  - Preferences section: Theme toggle, Notification toggle
- **Safe Area Insets:**
  - Top: Spacing.xl
  - Bottom: insets.bottom + Spacing.xl

## Design System

### Color Palette
**Light Theme:**
- Primary: #4A90E2 (Calm blue, for active states and CTAs)
- Success: #7ED321 (Green for completed habits)
- Background: #FFFFFF
- Surface: #F8F9FA (Habit cards)
- Text Primary: #2C3E50
- Text Secondary: #95A5A6
- Border: #E1E8ED

**Dark Theme:**
- Primary: #5FA3EF
- Success: #8FE134
- Background: #1A1A1A
- Surface: #2C2C2E
- Text Primary: #FFFFFF
- Text Secondary: #8E8E93
- Border: #38383A

### Typography
- **Header Title:** 28px, Bold (SF Pro Display / System)
- **Habit Name:** 17px, Regular
- **Body Text:** 15px, Regular
- **Button Text:** 17px, Semibold
- **Caption:** 13px, Regular

### Spacing
- xl: 24px
- lg: 16px
- md: 12px
- sm: 8px
- xs: 4px

### Component Specifications

**Habit Card:**
- Height: 64px
- Border radius: 12px
- Padding: Spacing.md
- Background: Surface color
- Border: 1px solid Border color
- Touch feedback: Opacity 0.8

**Floating Action Button:**
- Size: 56x56px
- Border radius: 28px (circular)
- Background: Primary color
- Icon: "+" (white, 24px)
- Position: Bottom-right, 16px from edges
- **Shadow (exact specs):**
  - shadowOffset: { width: 0, height: 2 }
  - shadowOpacity: 0.10
  - shadowRadius: 2
  - elevation: 4 (Android)

**Checkbox/Toggle:**
- Size: 24x24px
- Border radius: 6px (rounded square)
- Unchecked: Border color with transparent fill
- Checked: Success color fill with white checkmark
- Touch feedback: Scale to 0.95 on press

### Visual Feedback
- All touchable elements scale to 0.98 or apply 0.8 opacity on press
- Completed habits show Success color checkbox + line-through text + muted text color
- Smooth animations: 200ms ease-in-out for state changes

### Assets Required
**3 Preset Avatars** (minimalist, motivational aesthetic):
1. Mountain peak icon (representing goals/achievement)
2. Growing plant icon (representing growth/habits)
3. Rising sun icon (representing new day/fresh start)

Style: Simple, geometric, single-color silhouettes matching the primary color palette

### Accessibility
- Minimum touch target: 44x44px
- Color contrast ratio: 4.5:1 for text
- Support Dynamic Type (iOS) and font scaling (Android)
- VoiceOver/TalkBack labels for all interactive elements
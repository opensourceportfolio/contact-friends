# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Contact Friends is a React Native mobile app built with Expo Router that helps users track when they last contacted their friends and reminds them to stay in touch. The app uses Supabase for backend services and authentication.

## Development Commands

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser
- `npm run gen-types` - Generate TypeScript types from Supabase database schema

## Architecture

### Navigation Structure
- **Root Layout** (`app/_layout.tsx`): Provides SessionProvider and Toast notifications
- **Drawer Navigation** (`app/(drawer)/_layout.tsx`): Main navigation with Friends and Profile sections, includes biometric authentication
- **Tab Navigation** (`app/(drawer)/screen/main/(tabs)/_layout.tsx`): Friend lists organized by contact frequency (Late, 30, 60, 90 days)

### State Management
The app uses Zustand for global state management with multiple slices:
- **Store** (`app/store/index.ts`): Combines all slices with devtools
- **Friends Slice** (`app/store/friendsSlice.ts`): Friend CRUD operations
- **Visits Slice** (`app/store/visitsSlice.ts`): Visit tracking and management
- **User Slice** (`app/store/userSlice.ts`): User authentication state
- **Logs Slice** (`app/store/logSlice.ts`): Debug logging functionality

### Authentication & Session
- **SessionProvider** (`app/context/Session.tsx`): Manages Supabase authentication state
- **AuthProvider** (`app/context/Auth.tsx`): Handles biometric authentication using Face ID/Touch ID
- **Supabase Client** (`app/lib/supabase.ts`): Configured with auto-refresh and persistent sessions

### Data Models
- **Friend**: User's contacts with name, avatar, and contact frequency preferences
- **Visit**: Records of when user contacted each friend
- **FriendWithVisit**: Combined view showing friends with their latest contact date
- **Profile**: User profile information

### Key Features
- Friends organized by contact frequency (30, 60, 90, 180 days)
- Visit tracking with calendar integration
- Image upload for friend avatars
- Biometric authentication for app access
- Database views for efficient friend/visit queries (`friends_latest_visit`)

### Database Integration
- Uses Supabase with TypeScript types generated from schema
- Database types are auto-generated in `app/lib/database.types.ts`
- Soft deletion pattern (deleted flag) for friends and visits
- Row Level Security enforced through user_id filtering

### File Organization
- `app/component/`: Reusable UI components (friend lists, visit tracking, etc.)
- `app/hook/`: Custom hooks for data fetching and state management
- `app/model/`: Business logic and utility functions
- `app/type/`: TypeScript type definitions
- `app/(drawer)/screen/`: Route-based screen components
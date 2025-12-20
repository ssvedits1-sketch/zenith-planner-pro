# Product Requirements Document (PRD): Zenith Smart Planner

## 1. Project Overview
**Zenith Smart Planner** is a premium, all-in-one digital life organizer designed to boost productivity through smart scheduling, reflective journaling, and a robust gamification system. The app aims to transform mundane task management into an engaging, level-up experience while offering deep personalization and accessibility.

## 2. Target Audience
- Students and professionals seeking a unified productivity tool.
- Individuals interested in "gamified living" and self-improvement.
- Users requiring a multi-lingual interface (focused on Indian and Global markets).
- Mobile-first users who need a seamless cross-platform experience.

## 3. Key Features

### 3.1. Dynamic Dashboard (The "Hub")
- **Hero Section**: Time-sensitive greetings (Morning, Afternoon, Evening, Night Owl) with dynamic background gradients and motivational quotes.
- **Customizable Widgets**: A modular layout allowing users to toggle and reorder components (Calendar Strip, Progress, Ads, Gamification).
- **Daily Focus**: A dedicated space to set the "North Star" task for the day.
- **Notification Center**: Centralized hub for system updates, reminders, and security alerts.

### 3.2. Task & Event Management
- **Smart Tasks**: Support for priority levels (High, Medium, Low), categories, tags, and recurring deadlines.
- **Integrated Calendar**: A horizontal "Week Strip" for quick navigation and a full-featured calendar for long-term planning.
- **Quick Capture**: A floating action button (FAB) for instant entry of tasks and events from any screen.

### 3.3. Daily Dairy (Reflection)
- **Reflective Journaling**: A minimalist space for daily notes and reflections to supplement task management.
- **Editor Dialog**: Rich editing interface for quick entries.

### 3.4. Gamification System
- **Level & XP**: Users earn experience points (XP) for completing tasks, maintaining streaks, and logging in.
- **Badges & Achievements**: A trophy room for unlocking specific milestones (e.g., "7-Day Streak", "Early Riser").
- **Productivity Score**: A calculated metric based on task completion rates, visualized via interactive charts.
- **Leaderboards**: Competitive social elements to drive engagement (future scope implementation).

### 3.5. Accessibility & Experience
- **Multi-lingual Support**: Full localization for 8 Indian languages (Hindi, Tamil, Telugu, etc.) and 6 International languages.
- **Voice Intelligence**: Integration of voice commands for hands-free task creation.
- **Dark Mode**: High-contrast, premium dark theme design with glassmorphism.

### 3.6. Security & Persistence
- **Secure Auth**: Powered by Supabase for reliable authentication.
- **Access Control**: Support for PIN and Biometric security (planned/in-progress).
- **Offline Sync**: PWA capabilities for offline access and local data persistence.

## 4. Technical Stack
- **Frontend**: React 18, TypeScript, Vite.
- **Styling**: Tailwind CSS, Shadcn UI, Framer Motion.
- **Backend/DB**: Supabase (PostgreSQL, Auth, Storage).
- **State Management**: React Query (TanStack), Context API.
- **Cross-Platform**: Capacitor (Android/iOS), Vite PWA.
- **Visualization**: Recharts, Lucide React, Lottie-react.

## 5. Success Metrics
- **Retention**: Increase in Daily Active Users (DAU) through streak mechanics.
- **Productivity**: Higher task completion rates per user.
- **Satisfaction**: User feedback on the premium "Zen" aesthetic and ease of use.

## 6. Future Roadmap
- AI-driven schedule optimization.
- Collaborative shared lists and team leaderboards.
- Integration with external calendars (Google/Outlook).
- Advanced focus mode with ambient sounds.

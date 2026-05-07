# Walkie Talkie - Push to Talk Realtime App

## 1. Project Overview
- **Project Name**: Walkie Talkie
- **Type**: Realtime audio communication web app
- **Core Functionality**: Push-to-talk walkie talkie app with group and private user-to-user communication using LiveKit
- **Target Users**: Teams, friends, communities needing quick voice communication

## 2. Technology Stack
- **Frontend**: React + TypeScript + Vite
- **Realtime Audio**: LiveKit (WebRTC)
- **Hosting**: Netlify
- **State Management**: Zustand
- **Styling**: Tailwind CSS

## 3. Features

### Authentication
- Simple username-based entry (no password for demo)
- Persistent session storage

### Groups
- Create a group with a name
- Join existing groups
- Leave groups
- See who's in each group
- Push-to-talk within groups

### Private Messaging
- See list of online users
- Direct 1-on-1 voice communication with any user
- Push-to-talk for private calls

### Push-to-Talk Mechanics
- Hold spacebar or push-to-talk button to transmit
- Release to stop transmitting
- Visual indicator when transmitting
- Audio notification when receiving

### UI Components
- Online users list (sidebar)
- Groups list with member counts
- Active call indicator
- PTT button (large, mobile-friendly)
- Transmitting indicator (glowing border)

## 4. Architecture

### LiveKit Rooms
- One room per group: `group-{groupId}`
- Direct 1-on-1: dynamic room naming with both user IDs
- Data channels for signaling

### User Flow
1. Enter username
2. Appear in online users list
3. Create or join groups
4. Use PTT to talk

## 5. File Structure
```
/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── netlify.toml
├── .env.example
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── lib/
    │   └── livekit.ts
    ├── store/
    │   └── useStore.ts
    └── components/
        ├── Login.tsx
        ├── UsersList.tsx
        ├── GroupsList.tsx
        ├── CreateGroupModal.tsx
        └── PTTButton.tsx
```

## 6. API / Environment Variables
- `VITE_LIVEKIT_URL` - LiveKit server URL
- `VITE_LIVEKIT_API_KEY` - LiveKit API key
- `VITE_LIVEKIT_API_SECRET` - LiveKit API secret

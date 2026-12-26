# Desi Delivery Kalesh — 6 Player Online Starter

A small real-time browser game starter inspired by arcade scooter delivery games. It is an original prototype, not a copy of another game's source code or assets.

## Run locally
1. Install Node.js 18+.
2. In this folder run: `npm install`
3. Run: `npm start`
4. Open `http://localhost:3000` in multiple browser tabs.

## Put it online
Deploy this Node.js project to a host that supports persistent WebSocket connections (for example Render, Railway, or a VPS). Set the start command to `npm start`. Share the deployed URL with friends. Rooms are created in memory, so restarting the server clears rooms.

## Current prototype
- Create/join 4-character rooms
- Up to 6 players per room
- Real-time movement with Socket.IO
- Scooter colours, player names, parcel pickup and score
- Keyboard and basic mobile touch controls

## Next development steps
Add original scooter/character art, delivery destinations, map obstacles, collision/knockback, sound, match timer, leaderboard, reconnect handling, anti-cheat validation, and persistent accounts.

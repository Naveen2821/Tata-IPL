# TATA IPL Auction

A real-time multiplayer IPL Auction web application built with **React**, **Vite**, **Tailwind CSS**, and **Supabase** (Auth, Database, and Realtime), styled with an Apple Liquid Glass UI.

## Features
- **Mandatory Google OAuth Login** — Users sign in with Google before creating or joining rooms; invite links (`?room=XXXXXX`) automatically redirect players back into the room after sign-in.
- **Multiplayer Auction Rooms** — Host private or public rooms, share invite codes, switch teams in the lobby, chat live, and bid in real time with synced bid timers and host pause/resume controls.
- **Post-Auction Unsold Market & Strength Chart** — Fill remaining squad slots from unsold players at half base price and compare franchise squad strength.
- **Live Trade Window (15–20 min timer)** — Host-controlled post-auction trade window supporting real-time inter-team player swaps and cash offers.
- **Persistent User Profiles** — Per-user stats (games played, seasons, titles, favourite team/player, most-bid players, and display name) synced to Supabase with Row Level Security (RLS), plus full profile deletion.
- **Season Simulator** — Simulate a short or full IPL season with your auctioned squad.

## Tech Stack
- React + Vite
- Tailwind CSS
- Supabase (Auth, PostgreSQL with RLS, Realtime & Broadcast)
- Deployed on Vercel

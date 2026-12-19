# CivicPulse — Smart Community Complaint Management System

**Tagline:** *Pin it. Ping it. Fixed it.*

CivicPulse is a full-stack civic issue reporting and SLA-tracked department routing platform built with **React + Vite + Tailwind CSS**, **Node.js + Express**, **SQLite**, **JWT**, **Multer**, **Leaflet + OpenStreetMap (Nominatim)**, **node-cron**, and **react-i18next** (English, हिन्दी, ಕನ್ನಡ).

## Features
- **Blinkit-style Center-Pin Map & Address Picker:** Drag/zoom map under a fixed center pin, 600ms debounced Nominatim reverse geocoding with request cancellation & caching, autocomplete search (max 5 results), floating GPS button, Saved Addresses (`Home`, `Work`, `Other`), and manual fallback.
- **Automated Department Routing:** Complaints route strictly on the backend by category (`Electricity`, `Water`, `Road`, `Garbage/Sanitation`, `Streetlight`). Each department admin only sees and manages their own department's tickets.
- **SLA Tracking & Cron:** Category-specific SLAs (`Electricity 24h`, `Water 48h`, `Road 7 days`, `Garbage/Sanitation 24h`, `Streetlight 72h`), live countdowns, `node-cron` marking overdue tickets every 15 minutes, and average resolution time analytics.
- **Super Admin Console:** Cross-department performance breakdown and editable SLA hours per category.
- **Multilanguage (`react-i18next`):** English, Hindi (हिन्दी), and Kannada (ಕನ್ನಡ) saved in `localStorage`.

## Setup & Run Locally

### 1. Backend (`server/`)
```powershell
cd civicpulse/server
copy .env.example .env
npm install
npm run seed
npm start
```
Backend runs at `http://localhost:5000`.

### 2. Frontend (`client/`)
```powershell
cd civicpulse/client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| **Citizen** | `citizen@civicpulse.in` | `Citizen@123` |
| **Electricity Admin** | `electricity@admin.com` | `Admin@123` |
| **Water Admin** | `water@admin.com` | `Admin@123` |
| **Road Admin** | `road@admin.com` | `Admin@123` |
| **Sanitation Admin** | `sanitation@admin.com` | `Admin@123` |
| **Streetlight Admin** | `streetlight@admin.com` | `Admin@123` |
| **Super Admin** | `super@admin.com` | `Super@123` |

© 2026 CivicPulse

# ParkFlow frontend

A React + Vite parking management frontend. It uses mock data, React state and browser `localStorage`; there is no backend or database.

## Requirements
- Node.js 20 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Quality checks
```bash
npm run lint
npm test
npm run build
```

## Included features
- Dashboard with parking capacity summary and recent activity
- Parking slot grid and slot selection
- Vehicle entry with required-field checks, duplicate-active-plate prevention and free-slot validation
- Simulated entry ticket and photo selection preview
- Active session search
- Vehicle exit that releases the assigned slot
- Parking history and report filters
- CSV export of filtered report records
- Responsive sidebar and layout
- PWA web app manifest

## Mock state and persistence
Initial sample parking slots and sessions are defined in `src/data/initialData.js`. The `ParkingProvider` in `src/context/ParkingContext.jsx` shares state across screens and saves changes to `localStorage`. Use the **Reset demo data** button in the sidebar to restore sample data.

## Photo note
The browser file picker is used for photo selection. The selected image is previewed locally; it is not uploaded to a server. Camera capture can be added with browser media APIs when needed.

## PWA notes
`public/manifest.json` is linked from `index.html`. For a production PWA, serve over HTTPS and add appropriately sized icon assets and a service worker.

## Deployment
Run `npm run build` and deploy the generated `dist/` folder to a static host such as Netlify, Vercel or GitHub Pages. Configure the host to serve `index.html` for application routes if client-side routing is added.

## Important
This is a frontend demonstration using mock data. It does not provide secure authentication, server-side storage, payment processing or real-time synchronization between devices.


## Reports page
The Reports page uses browser-side mock parking session data. It includes start/end date filters, a parking-lot selector, total and active session counts, available and occupied spaces, occupancy percentage, searchable report records, CSV export of the currently filtered/search-matched rows, and a clear empty state. No database queries or revenue calculations are used. The demo currently models the Kigali City Parking location.

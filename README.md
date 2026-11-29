# TravelMate

TravelMate is a trip-planning app for organizing journeys from the first idea through the day-by-day itinerary. It brings trip details, places, activities, budgets, travel documents, and planning suggestions together in one responsive workspace.

## Main features

- **Trip management:** Create, view, edit, search, and delete trips with dates, destinations, travelers, and a total budget.
- **Destination details:** Keep place names, ratings, coordinates, addresses, and personal notes with each trip.
- **Daily itinerary:** Add, edit, remove, and chronologically review activities with times, notes, locations, and costs.
- **Budget tracking:** Compare estimated and actual activity spending. The backend calculates trip totals, remaining budget, and utilization whenever itinerary data changes.
- **Interactive map:** View itinerary locations on a Leaflet map using OpenStreetMap tiles. Place search can use OpenStreetMap without a key, or Google Places when configured.
- **Travel documents:** Upload and organize tickets, reservations, and other trip files.
- **Travel assistant:** Generate itinerary ideas and packing checklists. Gemini is optional; a built-in rule-based assistant works without an API key.
- **Demo persistence:** Run without MongoDB using local demo data and JSON persistence. Set `MONGODB_URI` to use MongoDB-backed persistence instead.

## Run the application

Install dependencies from the project root:

```powershell
npm install
npm --prefix client install
npm --prefix server install
```

Run both frontend and backend together:

```powershell
npm run dev
```

Or start them in separate terminals:

```powershell
npm --prefix server run dev
npm --prefix client run dev
```

The frontend is available at [http://localhost:5173](http://localhost:5173); the API runs at `http://localhost:4000`.

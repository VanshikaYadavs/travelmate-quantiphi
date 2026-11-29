# Project Plan

**Status**: In Progress
**Created**: 2026-11-29
**Mode**: AUGMENT
**Execution Mode**: auto

---

## 1. Project Overview

**Goal**: Complete and refine TravelMate as a polished trip-planning SPA with interactive Google Maps and Places context, nested trip and destination data, a vertical itinerary timeline, destination cards with place information and notes, estimated-versus-actual budget tracking, travel documents, and two assistant experiences.

**App Type**: SPA + API

**API Login**: Yes

**Mode**: AUGMENT

**Deployment Plan**: No deployment plan found

---

## 2. Backend — Express with Mongoose

| Component | Technology |
|-----------|-----------|
| **Language** | TypeScript |
| **Runtime** | Node |
| **Framework** | Express with Mongoose |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |
| **Orchestration** | docker-compose |

The API preserves the existing Express and Mongoose architecture and adds nested, flexible Mongoose structures for trips, destinations, itinerary entries, and notes. Every activity stores an estimated cost and actual cost. The backend aggregates trip estimated and actual totals and returns progress bar data for the UI. Google Maps and Google Places are external APIs accessed through the backend and browser integration; they are not Azure datastores. Google Maps supports the interactive view and geolocation coordinates, while Places supplies location details, ratings, and place metadata. Blob Storage remains the document object store.

The assistant integration has exactly two capabilities:

- Chatbot-powered itinerary suggestions
- Chatbot-generated packing checklist

---

## 3. Frontend — Web App

| Component | Technology |
|-----------|-----------|
| **Language** | TypeScript |
| **Framework** | React with Vite |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |

The existing Dashboard, Trips, Trip Detail, Documents, and Assistant pages remain. Trip Detail presents a vertical itinerary timeline and destination cards with Google Places information, ratings, coordinates, and editable notes. It includes an interactive Google Maps view and estimated-versus-actual trip budget progress. The Assistant page presents itinerary suggestions and a chatbot-generated packing checklist.

---

## 4. Services Required

| Azure Service | Role in App | Environment Variable | Default Value (Local) | Classification |
|---------------|------------|---------------------|----------------------|----------------|
| MongoDB | Primary data store for nested trips, destinations, itinerary entries, notes, users, and document metadata | MONGODB_URI | mongodb://localhost:27017/travelmate | Essential |
| Blob Storage | Store uploaded passports, reservations, tickets, and insurance documents | STORAGE_CONNECTION_STRING | UseDevelopmentStorage=true | Essential |

Google Maps and Google Places are external APIs, not Azure datastores. `GOOGLE_MAPS_API_KEY` authorizes the map, place details, and geolocation integrations.

---

## 5. Prerequisites

### Run

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Node.js | backend, frontend | ✅ | v20.19.4 |
| npm | backend, frontend | ✅ | 10.8.2 |
| MongoDB | MongoDB | ❓ | unconfirmed |
| Google Maps/Places API configuration | backend, frontend | ❓ | unconfirmed |

### Debug

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Docker | MongoDB, Blob Storage | ❓ | unconfirmed |
| Docker Compose | MongoDB, Blob Storage | ❓ | unconfirmed |
| Chrome or Edge | frontend | ❓ | unconfirmed |

Double-check all unconfirmed tools and configuration before local startup or debugging.

---

## 6. Design System & UI

**Component Library**: Fluent UI v9
**Style Direction**: Warm and editorial with calm destination imagery, clear data hierarchy, soft elevation, and compact 10px radii. The interface should feel premium and organized rather than decorative.
**Typography**: Inter, system-ui

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#1F7A6D` | Primary trip actions, active navigation, map-linked links, and budget totals |
| `accent` | `#E79F65` | Destination highlights, Google Places ratings, and travel status emphasis |
| `surface` | `#F7F5EF` | Main page and warm editorial canvas |
| `text` | `#17312D` | Headings and primary trip details |
| `muted` | `#6E7D79` | Captions, destination metadata, notes, and timestamps |
| `border` | `#DDE5E1` | Card dividers, form controls, timeline markers, and table borders |

### Pages

| Page | Route | Purpose | Layout |
|------|-------|---------|--------|
| Dashboard | `/` | Summarize active trips, upcoming plans, budget, and recent activity | header, nav, main, hero, grid, card-list, actions |
| Trips | `/trips` | Browse and manage trip records | header, nav, sidebar, main, list, table, actions, action-bar |
| Trip Detail | `/trips/:tripId` | Review a nested itinerary, Google Map and Places details, destination notes, and budget progress | header, nav, main, split(a\|b), tabs, card-list, table, action-bar |
| Documents | `/documents` | Organize reservations, tickets, insurance, and passport documents | header, nav, main, grid, card-list, table, actions, modal |
| Assistant | `/assistant` | Generate itinerary suggestions or a packing checklist for one trip | header, nav, main, split(a\|b), form, card-list, actions |

### Sample Content

For each page below, retain the existing TravelMate records and add the confirmed location, itinerary, and budget details.

```
Dashboard — trip:
| Trip | Destination | Dates | Budget | Status |
| Kyoto Spring Journey | Kyoto, Japan | Apr 12 — Apr 20, 2027 | $3,850 | Confirmed |
| Lisbon Long Weekend | Lisbon, Portugal | Jun 5 — Jun 9, 2027 | $1,920 | Planning |
| Copenhagen Design Week | Copenhagen, Denmark | Sep 14 — Sep 19, 2027 | $2,640 | Planning |

Trips — trip:
| Trip name | Destination | Departure | Travelers | Budget |
| Kyoto Spring Journey | Kyoto, Japan | Apr 12, 2027 | 2 | $3,850 |
| Lisbon Long Weekend | Lisbon, Portugal | Jun 5, 2027 | 2 | $1,920 |
| Copenhagen Design Week | Copenhagen, Denmark | Sep 14, 2027 | 1 | $2,640 |

Trip Detail — destination and itinerary:
| Day | Activity | Google Places location | Rating | Coordinates | Estimated | Actual | Note |
| Apr 12 | Check in at Ace Hotel Kyoto | Ace Hotel Kyoto, Shimogyo Ward | 4.5 | 35.0027, 135.7670 | $420 | $420 | Central base for the first four nights |
| Apr 13 | Nishiki Market walking tour | Nishiki Market, Central Kyoto | 4.6 | 35.0050, 135.7649 | $68 | $54 | Arrive before the lunch crowd |
| Apr 14 | Fushimi Inari early hike | Fushimi Inari Taisha, Fushimi Ward | 4.8 | 34.9671, 135.7727 | $24 | $18 | Bring rain layers |

Trip budget:
| Trip budget | Estimated total | Actual total | Progress |
| $3,850 | $1,028 | $512 | 50% of estimated spend |

Documents — document:
| Document | Trip | Category | Uploaded | Status |
| ANA boarding passes | Kyoto Spring Journey | Flight | Mar 28, 2027 | Ready |
| Kyoto hotel confirmation | Kyoto Spring Journey | Lodging | Mar 30, 2027 | Verified |
| Japan travel insurance | Kyoto Spring Journey | Insurance | Apr 1, 2027 | Expiring |

Assistant — itinerary suggestion:
Ask for a relaxed Kyoto itinerary for two under $4,000
| Activity | Estimated | Actual |
| Fushimi Inari before 8:00 AM | $24 | $18 |
| Nishiki Market at lunchtime | $68 | $54 |
| Gion walk after dinner | $0 | $0 |

Assistant — packing checklist:
Comfortable walking shoes · Compact umbrella · Light rain jacket · Travel documents
```

---

## 7. Project Structure

```
travelmate/
├── .azure/
│   └── project-plan.md
├── client/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── main.tsx
│   │   ├── state.tsx
│   │   ├── components/
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.ts
├── server/
│   ├── src/
│   │   ├── app.ts
│   │   ├── config/
│   │   ├── models/
│   │   │   ├── trip.ts
│   │   │   ├── destination.ts
│   │   │   ├── itinerary.ts
│   │   │   └── note.ts
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   └── middleware/
│   ├── tests/
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml
└── package.json
```

---

## 8. Route Definitions

| # | Method | Path | Description | Request Body | Response Body | Status Codes |
|---|--------|------|-------------|-------------|--------------|-------------|
| 1 | GET | `/api/health` | Health check | — | `{ status, services }` | 200, 503 |
| 2 | GET | `/api/trips` | List trips for the signed-in user | — | `Trip[]` | 200, 401, 503 |
| 3 | POST | `/api/trips` | Create a trip with nested destinations and itinerary | `{ name, destination, startDate, endDate, budget, description, destinations?, itinerary?, notes? }` | `Trip` | 201, 400, 401, 503 |
| 4 | GET | `/api/trips/:tripId` | Get trip details with nested destinations, itinerary, notes, and document references | — | `Trip` | 200, 401, 404, 503 |
| 5 | PATCH | `/api/trips/:tripId` | Update trip details or nested records | Partial trip fields | `Trip` | 200, 400, 401, 404, 503 |
| 6 | DELETE | `/api/trips/:tripId` | Delete a trip | — | `{ deleted: true }` | 200, 401, 404, 503 |
| 7 | GET | `/api/trips/:tripId/itinerary` | List vertical itinerary entries | — | `ItineraryItem[]` | 200, 401, 404, 503 |
| 8 | POST | `/api/trips/:tripId/itinerary` | Add an itinerary entry | `{ day, activity, placeId?, placeName, address?, latitude?, longitude?, rating?, estimatedCost, actualCost?, time, note? }` | `ItineraryItem` | 201, 400, 401, 404, 503 |
| 9 | PATCH | `/api/trips/:tripId/itinerary/:itemId` | Update an itinerary entry, place details, note, or cost | Partial itinerary fields | `ItineraryItem` | 200, 400, 401, 404, 503 |
| 10 | DELETE | `/api/trips/:tripId/itinerary/:itemId` | Delete an itinerary entry | — | `{ deleted: true }` | 200, 401, 404, 503 |
| 11 | GET | `/api/trips/:tripId/budget` | Return trip budget totals and progress bar data | — | `{ tripBudget, estimatedTotal, actualTotal, remaining, progressPercent }` | 200, 401, 404, 503 |
| 12 | GET | `/api/places/search` | Search Google Places for a destination or activity | `{ query, latitude?, longitude? }` | `Place[]` | 200, 400, 401, 503 |
| 13 | GET | `/api/places/:placeId` | Get Google Places details and geolocation coordinates | — | `{ placeId, name, address, latitude, longitude, rating, placeDetails }` | 200, 401, 404, 503 |
| 14 | GET | `/api/dashboard` | Get trip totals and summaries | — | `{ trips, budget, upcoming, recentActivity }` | 200, 401, 503 |
| 15 | GET | `/api/documents` | List document metadata | — | `TravelDocument[]` | 200, 401, 503 |
| 16 | POST | `/api/documents/upload-url` | Request a document upload URL | `{ tripId, fileName, contentType }` | `{ uploadUrl, document }` | 200, 400, 401, 503 |
| 17 | DELETE | `/api/documents/:documentId` | Delete document metadata and object | — | `{ deleted: true }` | 200, 401, 404, 503 |
| 18 | POST | `/api/assistant/itinerary` | Generate chatbot-powered itinerary suggestions | `{ tripId, preferences? }` | `{ suggestions, estimatedCosts }` | 200, 400, 401, 503 |
| 19 | POST | `/api/assistant/packing-checklist` | Generate a chatbot-powered packing checklist | `{ tripId, preferences? }` | `{ checklist }` | 200, 400, 401, 503 |

---

## 9. Next Steps

1. Run **azure-project-scaffold** to execute this plan
2. Run **azure-project-integrate** to wire the frontend to live data, smoke-test the backend, and create the migrations
3. Run **azure-debug-plan** → **azure-debug-generate** for Docker emulators and VS Code debugging
4. Run the **azure-deploy** agent when ready; it uses **azure-app-onboard** for architecture, cost estimation, IaC generation, provisioning, and health verification

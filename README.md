Deck.gl Mapping Task – React + Vite + Mapbox

A fully interactive mapping demo built using React, Vite, deck.gl, and Mapbox GL demonstrating professional-level geospatial visualization skills, performance optimization, clean architecture, and UX design.

This project implements all core requirements, including multi-layer visualization, clustering, choropleths, animated trips, hexagon aggregation, large-data handling, and UI controls.

🚀 Features Overview (What’s Implemented)

1. Points Layer (ScatterplotLayer) + Clustering

POIs across Mumbai, Surat, Ahmedabad, Bangalore

Filters:
✔ Type filter (restaurant, café, park, etc.)
✔ Minimum rating

Toggle:
✔ Client-side clustering using grid-based aggregation

2. Polygon / Choropleth Layer (GeoJsonLayer)
Multi-state polygon partitions
Dynamic color scale

Legend component displaying min/max values

3. Flow / Route Layer (LineLayer)
Intracity + intercity routes
Line width based on volume
Dynamic colors for low/high intensity flows

4. Animated Trips (TripsLayer)
Real-time playback with
✔ play/pause
✔ scrub/time-slider
✔ multi-city animated trips

5. Hexagon Aggregation Layer (HexagonLayer)
10,000 random points over India

Toggle between:
✔ raw points
✔ hex aggregation

6. UI Controls

Layer toggles (points, polygons, routes, trips, hex)

Filters (POI type, min rating)

Animation controls (play/pause, slider)

Tooltips & click-to-focus (auto zoom on feature click)

7. Performance Handling

Heavy computations encoded in useMemo
Accessors optimized to avoid array recreation
Large point dataset generated once and cached
No re-rendering of expensive layers unless required

📦 Installation & Running

1. Clone the repo
   git clone YOUR_REPO_URL
   cd your-project

2. Install dependencies
   npm install

3. Mapbox Token Setup (Required)

Create a .env file in the root:

VITE_MAPBOX_TOKEN=your_mapbox_access_token

You can get a free token from:
👉 https://account.mapbox.com/

4. Start development
   npm run dev

Open the browser at:
👉 http://localhost:5173


🎨 UI/UX Design Notes

The layout uses an absolute full-screen DeckGL canvas with a floating control panel.
Controls are positioned top-left; tooltips follow cursor.
Map interactions (zoom/pan/rotate) remain fully enabled while UI overlays sit on top.
Colors follow a clean, modern palette inspired by Tailwind CSS:
Red/orange/yellow for routes
Blue/green for trips
Slate/teal/cyan for points
Choropleth legend uses a smooth gradient reflecting min/max values.
Layer toggles never reinitialize the map — only layer arrays change.

🧠 Performance Notes (Optimizations)

This project demonstrates several important deck.gl performance techniques:

✔ useMemo for derived data
Filtered POIs
Clustered POIs
Layer arrays
Region color scales
Animated time values

✔ Fast accessors

To avoid new object creation per call:
getPosition: d => d.geometry.coordinates
No slicing, no array recreation.

✔ Cached 10k dataset

The large random point dataset is generated once at module scope:
const LARGE_POINTS = genPoints(10000);

✔ Layer updates only on dependent changes
Deck.gl re-draws only when the layers array reference changes.

✔ Hexagon aggregation for large points
HexagonLayer reduces 10k+ points to ~50–100 visual hex cells —
improving FPS during zoom/pan.

This combination results in smooth interaction even with multiple heavy layers enabled.

🏆 Stretch Goals (Supported / Optional)

The following are easy to add on top of current architecture:

Vector tile server (MVT) with TileLayer

Server-side clustering comparison

FPS/benchmark mode for 1k / 10k / 100k points

Offline basemap (MapTiler, MBTiles)

🧑‍💻 Author

Built as part of a Senior Frontend + Geospatial Engineer task using:

React
deck.gl
Mapbox
TypeScript
Vite

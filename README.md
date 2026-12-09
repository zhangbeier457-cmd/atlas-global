# Atlas Global

Mobile-friendly global public-data situational awareness dashboard.

## Current version

- Dark operations-center interface
- Interactive global map (Leaflet + CARTO basemap)
- Live USGS earthquake feed (past 24 hours)
- Magnitude and significance filters
- Event details, depth, magnitude and relative time
- Automatic refresh every five minutes
- GitHub Pages deployment workflow

## Run locally

Open `index.html` in a modern browser. A network connection is required for map tiles and live USGS data.

## Data and limitations

Earthquake data comes from the USGS public GeoJSON feed. This is an informational visualization, not an emergency alert service. Map tiles are provided by CARTO and map data by OpenStreetMap contributors.

## Roadmap

1. Add global news and conflict/event feeds from verifiable public sources.
2. Add source attribution, event deduplication and time filters.
3. Add configurable layers and map timeline.
4. Add backend caching, API health monitoring and deployment hardening.

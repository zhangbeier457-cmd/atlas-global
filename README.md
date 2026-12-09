# Atlas Global

Mobile-friendly global public-data situational awareness dashboard.

## Current version

- Dark operations-center interface
- Interactive global map (Leaflet + CARTO basemap)
- Live USGS earthquake feed (past 24 hours)
- Magnitude and significance filters
- Event details, depth, magnitude and relative time
- Automatic refresh every five minutes
- GitHub Pages deployment workflow with a pre-deployment validation gate
- Post-deployment public URL smoke test
- Atlas Agent CI checks for required files, core features, secure URLs, and inline JavaScript syntax

## Run locally

Open `index.html` in a modern browser. A network connection is required for map tiles and live USGS data.

Run the automated checks with Node.js 22 or later:

```bash
node scripts/validate-site.mjs
```

## Data and limitations

Earthquake data comes from the USGS public GeoJSON feed. This is an informational visualization, not an emergency alert service. Map tiles are provided by CARTO and map data by OpenStreetMap contributors.

The deployment workflow requires GitHub Pages to be enabled for the repository. A successful code-validation workflow does not mean the public website has been deployed.

## Roadmap

1. Complete and verify public deployment.
2. Add deployment URL smoke tests and uptime/feed-health monitoring.
3. Add global news and other event feeds from verifiable public sources.
4. Add source attribution, event deduplication, time filters, configurable layers, and a map timeline.
5. Add backend caching, API health monitoring, and deployment hardening.

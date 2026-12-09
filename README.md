# Atlas Global

Mobile-first global public-data situational awareness dashboard.

## Dashboard features

- Responsive dark command-center interface.
- Interactive global map with world-fit, reset-view, zoom, and fullscreen controls.
- Independent map layers:
  - **USGS earthquakes:** global events from the past 24 hours.
  - **NASA EONET:** curated open natural events, including fires, storms, floods, volcanoes, landslides, and more.
  - **NOAA weather alerts:** active alerts for the United States and supported territories.
- Unified event feed with type filters and recency/severity sorting.
- Per-source status, automatic five-minute refresh, and graceful handling when one source is unavailable.

## Public site

https://zhangbeier457-cmd.github.io/atlas-global/

## Data sources

- USGS: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
- NASA EONET v3: https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=200
- NOAA: https://api.weather.gov/alerts/active?status=actual
- Basemap: CARTO; map data © OpenStreetMap contributors.

NOAA alerts are US-focused. NASA EONET is a curated catalog, not a complete real-time sensor network. The dashboard is informational and is not an emergency alert service. It does not yet include a verified global military/conflict feed.

## Development checks

Requires Node.js 22 or later:

```bash
node scripts/validate-site.mjs
```

GitHub Actions runs the validator before deployment and performs a public URL smoke test.

## Roadmap

1. Verify source freshness and improve event-quality metadata.
2. Add attributed global news and corroborated conflict reporting.
3. Add timeline, historical filters, and event deduplication.
4. Add backend caching, uptime checks, and API health monitoring.
5. Expand the mobile companion with explicit Android permissions.


## 3D Earth globe

The dashboard uses a rotatable and zoomable Globe.gl Earth sphere with global imagery, relief texture, graticules, atmospheric glow, and public-event markers/area overlays. Drag to rotate, pinch or scroll to zoom, and select an event in the feed to focus its location. Live event feeds remain USGS, NASA EONET, and NOAA (US coverage).

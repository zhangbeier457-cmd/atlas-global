# Atlas Agent

Atlas Agent is the maintenance and quality-control layer for Atlas Global.

## Implemented capabilities

- CI validation of required files, data-source endpoints, responsive map controls, and inline JavaScript syntax.
- Pre-deployment validation before GitHub Pages deployment.
- Post-deployment public URL smoke test.
- Deployment failure diagnostics.

## Atlas Global dashboard

The public dashboard currently includes:
- USGS earthquakes from the past 24 hours.
- NASA EONET open natural events, including categories such as wildfires, severe storms, floods, volcanoes, landslides, drought, and dust/haze when curated by EONET.
- NOAA active weather alerts for the United States.
- Independent visibility switches for each map layer.
- A unified event feed with type filtering and recency/severity sorting.
- Full-world fit, default-view reset, fullscreen map, responsive resize handling, and mobile-first layout.
- Automatic data refresh every five minutes and per-source status indicators.

## Data sources and scope

- USGS GeoJSON feed: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
- NASA EONET API v3: https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=200
- NOAA active alerts: https://api.weather.gov/alerts/active?status=actual

NOAA alerts cover the United States and its supported territories, not the whole world. NASA EONET is a curated natural-event catalog and is not a complete sensor feed. Public event data can be delayed, incomplete, revised, or unavailable. The interface is informational, not an emergency alert service.

There is currently no validated global real-time armed-conflict or military-activity feed in the dashboard. Do not label unverified reports as confirmed events.

## Security and reliability

- Never place API keys, passwords, or access tokens in website source code.
- Use HTTPS data sources.
- Escape public text before inserting it into HTML.
- Validate every inline JavaScript block with Node.js before deployment.
- Treat each source independently: one failed source must not hide events from the others.
- Ask for confirmation before destructive actions or changes to account security.

## Next milestones

1. Add source-level freshness and data-quality indicators.
2. Add verified global news and conflict reporting with source attribution and corroboration labels.
3. Add event deduplication, time filters, and a timeline.
4. Add a backend cache and uptime/feed-health monitoring.
5. Extend Android companion automation only with explicit device-owner permissions.

## Limits

Atlas Agent automates repository checks and deployment workflows. It is not an unrestricted agent and cannot grant itself GitHub or Android permissions.


## 3D globe implementation

The map view is a Globe.gl / Three.js 3D Earth sphere, not a 2D Leaflet map. It uses a global Blue Marble texture, relief bump texture, night-sky background, graticules, atmosphere, interactive point markers and GeoJSON area overlays. Preserve mobile resizing, event-feed focus, layer toggles, and geographic/data-coverage caveats when extending it.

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
- GDELT DOC 2.0 global news coverage in the event feed; article links are original publisher links and coverage is not treated as independent verification.
- Public submarine cable route geometries rendered as globe paths; these are reference routes, not live operational/health telemetry.
- NASA GIBS daily MODIS Terra corrected true-colour imagery, requested from the newest available date in a five-day fallback window; imagery is not live video.
- Public Singapore LTA traffic-camera snapshots from data.gov.sg, including coordinates, image URL, and capture timestamp; refreshed by Atlas every 60 seconds while enabled. These are still frames rather than continuous video.
  - An on-demand MassDOT public CCTV asset-inventory layer, with camera location markers, device/status metadata, and official access links. This is not a live video feed; MassDOT image access requires TrafficLand authorization, and NYC DOT camera-feed data requires a data-sharing agreement.
  - A solar-position-based day/night terminator calculated from current UTC time and drawn as a globe path.
- Independent visibility switches for each map layer.
- A unified event feed with type filtering and recency/severity sorting.
- Full-world fit, default-view reset, fullscreen map, responsive resize handling, and mobile-first layout.
- Automatic data refresh every five minutes and per-source status indicators.

## Data sources and scope

- USGS GeoJSON feed: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
- NASA EONET API v3: https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=200
- NOAA active alerts: https://api.weather.gov/alerts/active?status=actual
- GDELT DOC 2.0: https://api.gdeltproject.org/api/v2/doc/doc
- Singapore LTA public traffic snapshot API: https://api.data.gov.sg/v1/transport/traffic-images
- MassDOT CCTV asset inventory: https://gisstg.massdot.state.ma.us/arcgis/rest/services/Assets/CCTV/MapServer/0
- Global cable geometry service: https://services.arcgis.com/bDAhvQYMG4WL8O5o/arcgis/rest/services/Global_Submarine_Cable_Map/FeatureServer/1

NOAA alerts cover the United States and its supported territories, not the whole world. NASA EONET is a curated natural-event catalog and is not a complete sensor feed. Public event data can be delayed, incomplete, revised, or unavailable. The interface is informational, not an emergency alert service.

GDELT news is media coverage, not incident verification, and its source-country field is not an incident geolocation. Cable paths are reference geography and do not indicate operational status. There is currently no validated global real-time armed-conflict or military-activity feed, aircraft feed, maritime AIS feed, global CCTV network, continuous CCTV-video feed, or live satellite-video feed. CCTV support is regional: Singapore periodically refreshed still snapshots plus MassDOT camera-location metadata; NYC's official viewer is linked externally. Do not label unverified reports as confirmed events.

## Security and reliability

- Never place API keys, passwords, or access tokens in website source code.
- Use HTTPS data sources.
- Escape public text before inserting it into HTML.
- Validate every inline JavaScript block with Node.js before deployment.
- Treat each source independently: one failed source must not hide events from the others.
- Ask for confirmation before destructive actions or changes to account security.

## Next milestones

1. Add a same-origin backend cache/proxy for browser-restricted aircraft and maritime feeds.
2. Add aircraft tracking and maritime AIS through a server-side cache/proxy after provider coverage and rate limits are validated.
3. Add authorized public CCTV and broadcast streams with stream-health checks.
4. Add event deduplication, time filters, and a timeline with corroboration labels.
5. Extend Android companion automation only with explicit device-owner permissions.

## Limits

Atlas Agent automates repository checks and deployment workflows. It is not an unrestricted agent and cannot grant itself GitHub or Android permissions.


## 3D globe implementation

The map view is a Globe.gl / Three.js 3D Earth sphere, not a 2D Leaflet map. It uses a global Blue Marble texture, relief bump texture, night-sky background, graticules, atmosphere, interactive point markers and GeoJSON area overlays. Preserve mobile resizing, event-feed focus, layer toggles, and geographic/data-coverage caveats when extending it.

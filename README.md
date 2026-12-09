# Atlas Global

Mobile-first global public-data situational awareness dashboard.

## Dashboard features

- Responsive dark command-center interface.
- Interactive global map with world-fit, reset-view, zoom, and fullscreen controls.
- Independent map layers:
  - **USGS earthquakes:** global events from the past 24 hours.
  - **NASA EONET:** curated open natural events, including fires, storms, floods, volcanoes, landslides, and more.
  - **NOAA weather alerts:** active alerts for the United States and supported territories.
  - **GDELT global news:** recent worldwide media coverage, with publisher, source country, timestamp, and original article link. News is not independently verified and is not geolocated to an exact incident point.
  - **Submarine cables:** public global cable route geometries from an ArcGIS feature service sourced from Greg's Cable Map (GPL). Routes are reference geography, not live cable health/status.
  - **NASA GIBS satellite imagery:** daily MODIS Terra corrected true-colour global imagery. The viewer requests the newest available image from the previous five days; this is satellite imagery, not live video, and is typically delayed by about a day.
  - **Public camera image feeds:** Singapore LTA (about 20-second source refresh), Finland Fintraffic / Digitraffic (over 470 road-weather cameras; images about every 10 minutes, CC BY 4.0 attribution), and London TfL JamCams (around 900 camera records; still images refreshed about every 3 minutes and short MP4 clips where supplied). Atlas reloads camera catalogs while the layer is enabled. These are refreshed still images or short clips, not uninterrupted live video.
  - **Camera inventory:** Massachusetts MassDOT locations are retained as inventory-only reference records and are not drawn as watchable camera pins. Live JPEG imagery requires authorized TrafficLand access; NYC DOT's public viewer remains an external link and its developer feed requires a data-sharing agreement.
  - **Day/night boundary:** a solar-position calculation based on current UTC time, drawn as a line on the 3D globe; it is a calculated terminator, not a live illumination sensor.
- Unified event feed with type filters and recency/severity sorting.
- Per-source status for five feeds, automatic five-minute refresh, cached cable geometry, and graceful handling when one source is unavailable.

## Public site

https://zhangbeier457-cmd.github.io/atlas-global/

## Data sources

- USGS: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
- NASA EONET v3: https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=200
- NOAA: https://api.weather.gov/alerts/active?status=actual
- GDELT DOC 2.0: https://api.gdeltproject.org/api/v2/doc/doc
- Singapore LTA traffic snapshots: https://api.data.gov.sg/v1/transport/traffic-images
- Finland Fintraffic / Digitraffic weather cameras: https://tie.digitraffic.fi/api/weathercam/v1/stations
- London TfL JamCams: https://api.tfl.gov.uk/Place/Type/JamCam
- MassDOT public CCTV asset inventory: https://gisstg.massdot.state.ma.us/arcgis/rest/services/Assets/CCTV/MapServer/0
- Submarine cable geometries: https://services.arcgis.com/bDAhvQYMG4WL8O5o/arcgis/rest/services/Global_Submarine_Cable_Map/FeatureServer/1
- Basemap: CARTO; map data © OpenStreetMap contributors.

NOAA alerts are US-focused. NASA EONET is a curated catalog, not a complete real-time sensor network. The dashboard is informational and is not an emergency alert service. GDELT results represent media coverage, not verified incidents. Cable geometry is not live operational status. It does not yet include a verified global military/conflict feed, aircraft tracking, maritime AIS, a global CCTV network, continuous CCTV video, or live satellite video. Public camera image coverage currently includes Singapore, Finland and London, plus a Massachusetts inventory-only reference layer; regional coverage is uneven and image/clip availability depends on each operator.

## Development checks

Requires Node.js 22 or later:

```bash
node scripts/validate-site.mjs
```

GitHub Actions runs the validator before deployment and performs a public URL smoke test.

## Roadmap

1. Add a backend cache/proxy for feeds that block browser CORS, including aircraft and maritime data.
2. Add aircraft tracking and maritime AIS only after provider access, coverage, and rate limits are validated.
3. Add licensed public camera streams and broadcast sources with stream-health checks.
4. Add event corroboration, timeline, historical filters, and source-quality metadata.
5. Add backend uptime checks and API health monitoring.


## 3D Earth globe

The dashboard uses a rotatable and zoomable Globe.gl Earth sphere with global imagery, relief texture, graticules, atmospheric glow, and public-event markers/area overlays. Drag to rotate, pinch or scroll to zoom, and select an event in the feed to focus its location. Live event feeds remain USGS, NASA EONET, and NOAA (US coverage).

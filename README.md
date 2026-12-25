# ITQ Plane Spotter

Real-time aviation intelligence dashboard for Düsseldorf Airport (EDDL/DUS). Track visible planes, upcoming flights, weather conditions, and active runways.

**Live Demo:** https://github-throwaway.github.io/itq-plane-spotter/

## Features

- **Live Map**: Large Leaflet + OpenStreetMap map with every airborne plane from the FlightRadar24 feed. DUS traffic and the plane you click trail a line of their whole flight so far, other planes one since they appeared on the map
- **Flight Board**: One list like an airport board: planes in view first, then flights landing within 2 hours
- **Flight Details**: One flight is open with airline, aircraft, photo, altitude and speed: the closest plane in view, or the one you click. Clicking also follows it on the map; click again to return to the airport
- **Conditions**: Temperature, wind, visibility and active runway from the EDDL METAR/ATIS
- **Dynamic Refresh**: Automatically adjusts update frequency based on flight activity, and warns when no new data arrives

## Architecture

Single-page web application built with:
- Pure HTML5, CSS3, and vanilla JavaScript
- No build process or dependencies required
- Direct API integration with FlightRadar24 via a self-hosted Cloudflare Worker CORS proxy

## Running Locally

Simply open `index.html` in your browser or serve it with a local web server:

```bash
# Python 3
python3 -m http.server 8000

# Node.js http-server
npx http-server -p 8000
```

Then navigate to `http://localhost:8000`

## Configuration

### View Bounds
Adjust the monitored geographic area in `index.html`:

```javascript
const VIEW_BOUNDS = {
    north: 51.320,  // Northern boundary
    south: 51.290,  // Southern boundary
    west: 6.820,    // Western boundary
    east: 6.900     // Eastern boundary
};

const SEARCH_BOUNDS = {
    north: VIEW_BOUNDS.north + 0.09,
    south: VIEW_BOUNDS.south - 0.09,
    west: VIEW_BOUNDS.west - 0.12,
    east: VIEW_BOUNDS.east + 0.12
};
```

### Refresh Interval
The app uses dynamic refresh intervals based on flight activity:

```javascript
const REFRESH_INTERVAL_FAST = 15000;    // 15 seconds when planes are nearby
const REFRESH_INTERVAL_NORMAL = 30000;  // 30 seconds when moderate activity
const REFRESH_INTERVAL_SLOW = 60000;    // 60 seconds when no activity
```

## Project Structure
```
itq-plane-spotter/
├── index.html          # Complete web application
├── cors-proxy/         # Cloudflare Worker CORS proxy (worker.js, wrangler.toml)
├── .gitignore         # Git ignore rules
└── README.md          # This file
```

## Technologies

**Frontend:**
- HTML5, CSS3, Vanilla JavaScript
- No build process or dependencies

**Data Sources:**
- [FlightRadar24](https://www.flightradar24.com/) - Flight tracking and scheduled flights
- [Planespotters.net](https://www.planespotters.net/) - Aircraft photos
- [ATIS Guru](https://atis.guru/) - Runway information and METAR
- [OpenStreetMap](https://www.openstreetmap.org/) via [Leaflet](https://leafletjs.com/) - Map

## Features in Detail

### Design
Map, board and one strip of conditions, nothing else. Strong colour is only used for status: green = arriving at DUS, amber = departing. ITQ branding follows itq.eu: logo, royal blue `#04055A`, coral `#FF4F41` and the Titillium Web font, all set at the top of the stylesheet in `index.html`. City names for airport codes are in `CITIES` in `index.html`; unknown codes are shown as they are.

### Map Alignment
The map starts centered on the VIEW_BOUNDS area, which is outlined with a dashed box.

## Deployment

### GitHub Pages
The app is deployed at: https://github-throwaway.github.io/itq-plane-spotter/

To deploy your own:
1. Fork this repository
2. Enable GitHub Pages in repository settings
3. Select the main branch as source
4. Access at `https://your-username.github.io/itq-plane-spotter`

## CORS Proxy (Cloudflare Worker)

The browser can't call the flight and ATIS APIs directly, so requests go through a small proxy in `cors-proxy/worker.js`. It only forwards to the hosts the dashboard needs, and only answers the site's own origin and localhost. (It replaces corsproxy.io, which no longer accepts requests without an API key.)

Deploy it once with a free Cloudflare account:

```bash
cd cors-proxy
npx wrangler login
npx wrangler deploy
```

Then set `CORS_PROXY` in `index.html` to the URL wrangler prints, followed by `/?url=`:

```javascript
const CORS_PROXY = 'https://itq-cors-proxy.<your-subdomain>.workers.dev/?url=';
```

## Troubleshooting

### No flights showing
- Check browser console for errors
- Verify internet connectivity
- Try refreshing the page
- Check if FlightRadar24 is accessible in your region

### CORS proxy issues
The app reaches FlightRadar24, Planespotters and ATIS Guru through its own CORS proxy, a Cloudflare Worker in `cors-proxy/`. If no data loads:
- Check the browser console for errors on requests to the `workers.dev` URL
- Make sure the worker is deployed and `CORS_PROXY` in `index.html` points at it
- If you serve the site from another domain, add it to `ALLOWED_ORIGINS` in `cors-proxy/worker.js` and redeploy

## License

This project is for educational purposes only. FlightRadar24 data is accessed through unofficial means and not intended for commercial use. For commercial FlightRadar24 data access, contact business@fr24.com.

## Credits

- [FlightRadar24](https://www.flightradar24.com/)
- [Planespotters.net](https://www.planespotters.net/)
- [ATIS Guru](https://atis.guru/) - Runway information and METAR

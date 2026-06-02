# Web App

This is a static HTML/CSS/JS dashboard that listens to the backend WebSocket and renders live workout data plus the simulated robot position.
It also polls the backend `/frame` endpoint to show the live camera feed.

Serve it with any static server, for example:

```bash
cd web
python3 -m http.server 5173
```

Then open: http://localhost:5173

Update the WebSocket URL in the UI if the backend is on another host.

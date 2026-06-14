# AI Rewrite Endpoint

The browser app does not call model providers directly. Configure a private server endpoint with:

```bash
VITE_AI_REWRITE_ENDPOINT=/api/rewrite-strudel
```

The app posts:

```json
{
  "piece": {
    "title": "Local generated title",
    "bpm": 144,
    "durationSeconds": 45,
    "strudelCode": "..."
  },
  "input": {
    "seed": "...",
    "bpm": 144,
    "visualMode": "thermal-fluid",
    "intensity": 0.9
  },
  "brief": "Rewrite this Strudel code as a Jeff Mills-inspired high-pressure electro-techno 45 second sketch..."
}
```

The endpoint must return:

```json
{
  "title": "API Slam Revision",
  "strudelCode": "// API Slam Revision - arrangement: 45s\n// style: high-pressure electro-techno\nsetcps(144/60/4)\nstack(...)",
  "notes": ["tightened fracture grid"],
  "riskLevel": "safe"
}
```

The frontend accepts the rewrite only if the returned code includes:

- `arrangement: 45s`
- `style: high-pressure electro-techno`
- `setcps`
- `stack(`
- `RobotBass`

If the endpoint is missing, fails, or returns invalid code, the app keeps the local generated piece.

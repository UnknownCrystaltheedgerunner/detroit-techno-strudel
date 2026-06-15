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
  "brief": "Rewrite this Strudel code as a Detroit 909 pressure + industrial club weight 45 second sketch..."
}
```

The endpoint must return:

```json
{
  "title": "API Slam Revision",
  "strudelCode": "// API Slam Revision - arrangement: 45s\n// style: Detroit 909 pressure + industrial club weight\nsetcps(144/60/4)\nsamples('/samples/techno-kit/strudel.json')\nstack(...)",
  "notes": ["tightened fracture grid"],
  "riskLevel": "safe"
}
```

The frontend accepts the rewrite only if the returned code includes:

- `arrangement: 45s`
- `style: Detroit 909 pressure + industrial club weight`
- `samples('/samples/techno-kit/strudel.json')`
- `setcps`
- `stack(`
- `Engine`
- `Rumble`
- `Pressure`
- `Fracture`
- `Stabs`

The frontend rejects rewrites that depend on `github:tidalcycles/dirt-samples`. Use the built-in sample names from `public/samples/techno-kit/strudel.json`, such as `kick_hard`, `rumble_c`, `hat_metal`, `rim_short`, and `stab_dark`.

If the endpoint is missing, fails, or returns invalid code, the app keeps the local generated piece.

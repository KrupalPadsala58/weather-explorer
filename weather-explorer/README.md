# Weather Explorer

A small full-stack app that fetches historical daily weather from Open-Meteo,
stores the raw response in an S3 bucket, and lets you browse and chart the
stored files from a React dashboard.

**Live demo:** `<ADD YOUR DEPLOYED FRONTEND URL HERE>`
**API base URL:** `<ADD YOUR DEPLOYED BACKEND URL HERE>`
_Last verified live: `<DATE>`_

## Architecture

```
frontend (React + Vite + Tailwind)  --->  backend (FastAPI)  --->  Open-Meteo API
                                                |
                                                v
                                          AWS S3 bucket (raw JSON storage)
```

- **Backend**: FastAPI, chosen over Flask for built-in request validation
  (Pydantic), async support (used for the outbound Open-Meteo call), and
  automatic OpenAPI docs at `/docs`.
- **Storage**: AWS S3 (free tier, no always-on cost for light usage). The
  storage layer lives entirely in `backend/app/storage.py` — routes never
  call `boto3` directly — so swapping in Google Cloud Storage later only
  means rewriting that one file.
- **Frontend**: React + Vite + Tailwind, with Recharts for the line chart.
  Three components map directly to the three required features: input
  panel, file list, and chart/table view.

## Repository layout

```
backend/
  app/
    main.py         # FastAPI app, CORS, error handling
    routes.py        # the 3 required endpoints
    storage.py        # S3 client (list/upload/get)
    weather_client.py # Open-Meteo API call
    validation.py      # coordinate/date validation
  requirements.txt
  Dockerfile
frontend/
  src/
    App.jsx
    api.js
    components/
      InputPanel.jsx
      FileList.jsx
      WeatherView.jsx   # chart + paginated table
```

## Design decisions

- **Validation lives in one module** (`validation.py`) and raises
  `HTTPException` directly, so route handlers stay thin and every error goes
  through the same JSON error shape (`{"status": "error", "message": "..."}`).
- **31-day range cap and future-date check** are enforced server-side, not
  just in the UI, since the frontend is not a trust boundary.
- **File listing uses `list_objects_v2` via the paginator**, not a manual
  scan, so it stays efficient as the bucket grows.
- **The frontend never re-fetches Open-Meteo.** Once a file is stored, all
  chart/table views read from `/weather-file-content/{file}`, per the "avoid
  excessive external API calls" requirement.
- **CORS origins are configurable** via `ALLOWED_ORIGINS` env var rather than
  hardcoded, so the same backend works for local dev and the deployed
  frontend URL.

## Local setup

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # then fill in S3_BUCKET_NAME etc.
export $(cat .env | xargs)   # or use a tool like direnv
uvicorn app.main:app --reload
```

Backend runs at `http://localhost:8000`. Interactive docs at
`http://localhost:8000/docs`.

**AWS S3 setup** (one-time, free tier):
1. Create an S3 bucket (any unique name, e.g. `weather-explorer-yourname`).
2. Create an IAM user with an inline policy scoped to that bucket only
   (`s3:PutObject`, `s3:GetObject`, `s3:ListBucket` on
   `arn:aws:s3:::your-bucket-name` and `arn:aws:s3:::your-bucket-name/*`).
3. Generate an access key for that user, and either export
   `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` as env vars locally, or
   configure them as secrets in your deployment platform. Never commit keys.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_BASE_URL to your backend URL
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Deployment (free tier)

**Backend — Render (free web service)**
1. Push this repo to GitHub.
2. On Render: New → Web Service → connect the repo, root directory
   `backend`, environment: Docker (uses the included `Dockerfile`).
3. Add environment variables: `S3_BUCKET_NAME`, `AWS_REGION`,
   `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `ALLOWED_ORIGINS`.
4. Deploy. Note the free tier spins down after inactivity — first request
   after idle may take ~30s to wake up. If that's a problem for review, redeploy
   right before the review or upgrade to an always-on instance.

(Cloud Run works too if you have a GCP account with billing enabled for free-tier
usage: `gcloud run deploy --source backend --allow-unauthenticated`.)

**Frontend — Vercel**
1. On Vercel: New Project → import the repo, root directory `frontend`.
2. Framework preset: Vite. Add env var `VITE_API_BASE_URL` = your deployed
   backend URL.
3. Deploy. Vercel gives a permanent `https://<project>.vercel.app` URL.

After both are deployed, update `ALLOWED_ORIGINS` on the backend to include
the real Vercel URL, and update this README's live demo link.

## Libraries used

**Backend:** fastapi, uvicorn, httpx (async Open-Meteo calls), boto3 (S3),
pydantic (request validation).

**Frontend:** react, vite, tailwindcss, recharts (line chart).

## Known limitations / edge cases handled

- Empty bucket → file list renders an empty state, not an error.
- Invalid/missing file → `GET /weather-file-content/{file}` returns 404 with
  `{"status": "error", "message": "not found"}`.
- Date range > 31 days, start after end, out-of-range lat/lon, and
  end date in the future are all rejected with 400 and a specific message.
- Open-Meteo failures (network or non-200) surface as 502, not a silent
  500, so the frontend can show a meaningful error.

## Testing

Minimal but real: with the backend running locally,

```bash
curl http://localhost:8000/health
curl -X POST http://localhost:8000/store-weather-data \
  -H "Content-Type: application/json" \
  -d '{"latitude": 23.02, "longitude": 72.57, "start_date": "2026-01-01", "end_date": "2026-01-05"}'
curl http://localhost:8000/list-weather-files
```

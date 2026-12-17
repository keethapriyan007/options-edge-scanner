# Options Edge Scanner – Android deployment

## Architecture
- GitHub Pages hosts `index.html`, `analyze.js`, and `config.js`.
- Render runs `server.js` and provides Yahoo Finance chart candles.
- Indian stocks use Yahoo symbols such as `RELIANCE.NS`; indices include `^NSEI`; crypto symbols include `BTC-USD`, `ETH-USD`, `SOL-USD`, and `GALA-USD`.

## 1. GitHub Pages frontend
Upload/replace these files in the root of your public GitHub repository: `index.html`, `analyze.js`, `config.js`. Keep Pages on `main` / `/(root)`.

## 2. Render backend
Create a Render Web Service from the same public GitHub repository. Select Node, Build Command `npm install`, Start Command `npm start`, and Free plan for testing. `server.js` and `package.json` must be in repository root. Render provides `PORT`; this server binds to `0.0.0.0`.

## 3. Connect frontend to backend
After deployment, open `https://YOUR-SERVICE.onrender.com/health`; it should return JSON saying the backend is running. Copy the exact Render URL and edit `config.js`, replacing `https://YOUR-RENDER-SERVICE.onrender.com` with the actual URL (no trailing slash). Commit the change.

## 4. Test
Open your GitHub Pages site and press Start scanning. Test a small selection first: `BTC-USD`, `RELIANCE.NS`, and `^NSEI`.

## Notes
- This build uses browser alerts only while the scanner page is open; it does not scan when the phone is closed.
- Render Free services sleep after 15 minutes without inbound traffic and can take about a minute to wake. The first scan may be slow.
- Market data is sourced from Yahoo Finance, not directly from NSE or a crypto exchange. It can be delayed, incomplete, rate-limited, or unavailable. Do not use it as a live execution feed.
- No API secrets are needed; do not add private keys to the public GitHub repository.

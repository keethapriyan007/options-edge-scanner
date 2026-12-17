# Options Edge Scanner — GitHub Pages only

This is a static-browser version. It does not require Node.js, Render, a server, or private API keys.

## Files to upload
Upload these three files to the ROOT of the GitHub repository:
- `index.html`
- `analyze.js`
- `.nojekyll` (optional; hidden file)

Do NOT upload or use the old `server.js` or `package.json` for GitHub Pages. GitHub Pages cannot run Node.js.

## Enable GitHub Pages (Android)
1. Open your repository on github.com.
2. Open Settings → Pages.
3. Under Build and deployment, select `Deploy from a branch`.
4. Select branch `main` and folder `/(root)`.
5. Save if the button is enabled. If it is disabled, that setting is already selected.
6. Open the Actions tab and wait for the Pages build/deployment workflow to finish. The site URL is `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.

## Data sources
- Crypto symbols BTCUSDT, ETHUSDT, SOLUSDT, GALAUSDT use Binance's public market-data endpoint `data-api.binance.vision`.
- NSE stocks (`.NS`) and indices (`^NSEI`, `^NSEBANK`) use Yahoo Finance's chart endpoint directly from the browser.
- Yahoo Finance is unofficial for this purpose. It can block browser-origin requests, rate-limit requests, delay quotes, or change its API. GitHub Pages cannot proxy or bypass CORS.
- If crypto works but NSE rows show a CORS/non-JSON error, this is a source/browser restriction. A true fix requires a CORS-enabled NSE data provider (often with an API key) or a backend; GitHub Pages alone cannot bypass it.

## Use
1. Open the Pages URL in Chrome.
2. Select a few symbols first (the default is Nifty 50, Bank Nifty, BTC, ETH, SOL and GALA).
3. Choose 5m, 15m, 30m, 1h or 1d.
4. Press Start scanning.
5. Keep the page open. Use Enable browser alerts and allow notifications if supported.

## Important
- The scanner calculates technical signals; it does not place orders.
- It does not scan while the browser is closed or the phone is asleep. Android may pause background tabs.
- Binance data is exchange-specific. Yahoo NSE data may be delayed and is not guaranteed to match Groww.
- A rescan interval is not a candle update interval. For example, scanning every 5 minutes does not make the source data tick-by-tick live.
- Test on paper trading first. Signals are not guaranteed to be profitable.

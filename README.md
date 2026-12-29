# 🎬 Vidtube – React Application

A YouTube-inspired video streaming web application built using React. It allows users to browse, search, and watch videos in a clean and responsive interface.

---

## 🚀 Features

- Video listing  
- Search functionality  
- Video player page  
- Sidebar navigation  
- React Router navigation  
- Responsive UI  

---

## 🛠 Tech Stack

- React  
- JavaScript  
- React Router  
- CSS / CSS Modules  
- YouTube Data API  

---

## Run locally

Use Node 22 or newer. Run npm ci, then node --test tests/youtube.test.mjs.
For local API calls, put YOUTUBE_API_KEY in the ignored .env file and run
npx netlify-cli dev. Use the Netlify Dev URL so /api/youtube reaches the function.
The Vite dev server alone only serves the frontend.

## Deploy on Netlify

1. Revoke the exposed key in Google Cloud. Treat old builds and caches as public.
2. Restrict a new server key to YouTube Data API v3. Use a server IP restriction
   only with a known fixed outbound IP. Browser referrer restrictions do not
   apply to function requests.
3. In Netlify project settings remove VITE_YOUTUBE_API_KEY. Set YOUTUBE_API_KEY
   for production functions. Keep credentials out of Git, netlify.toml and
   untrusted deploy previews. Redeploy after changing variables.
4. Verify /api/youtube?kind=feed&value=0 returns JSON with items. A 503 means
   the function lacks its key. A 502 means the upstream call failed. Verify
   the function rate limit in the deploy log and monitor Google API quotas.
   This public endpoint can still consume quota.

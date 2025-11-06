# Fuel Portal Backend (Node.js + Express)

This is the backend API for your Fuel Management Portal.

## Quick start (Windows)

1. Unzip the archive into a folder, e.g. `C:\projects\fuel-portal-backend`
2. Edit `.env.example` and save as `.env` with your Neon `DATABASE_URL` and JWT secret.
3. Open PowerShell in the folder and run:
   ```powershell
   npm install
   npm run init-db
   npm start
   ```
4. Server will run at `http://localhost:4000`. Health: `http://localhost:4000/health`

## Render URL (suggested)
Backend URL (for frontend API_BASE): https://fuelportal-api.onrender.com

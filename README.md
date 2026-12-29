# ShopAlpha — Render-ready release (v2.2.0)

Full-stack demo storefront built with Node.js, Express, SQLite, and vanilla JavaScript.

## Included features

- Product catalogue with bundled JPG product images
- Product search, category filters, and sorting
- User registration and login
- Cart, checkout, stock updates, and order history
- SQLite database initialization and product seeding

## Render deployment

This repository includes `render.yaml` for a Render Node web service.

1. Push the contents of this project folder to a GitHub repository.
2. In Render, choose **New → Blueprint** and connect that repository.
3. Render reads `render.yaml` and configures the service.
4. The blueprint uses Node.js 22, `npm ci`, `npm start`, a `/health` health check, a generated `JWT_SECRET`, and a persistent disk mounted at `/var/data`.
5. After deployment, open the Render service URL.

**Important:** The blueprint uses Render's `starter` plan because SQLite needs persistent disk storage to retain users, orders, and stock across deploys/restarts. Persistent disks are a paid Render feature. If you use a free instance without a persistent disk, SQLite data stored on the instance filesystem can be lost when the service restarts or redeploys.

## Local development (Windows PowerShell)

From the folder containing `package.json`:

```powershell
node -v
npm.cmd ci
npm.cmd start
```

Open http://localhost:3001.

## Environment variables

- `PORT`: supplied by Render; defaults to 3001 locally.
- `NODE_ENV`: set to `production` on Render.
- `JWT_SECRET`: required in production. Render generates it through the blueprint.
- `DB_PATH`: optional SQLite file path. Render sets it to `/var/data/store.db`; locally it defaults to `store.db` in this folder.

## Notes

- This is a demo store and does not process real payments.
- Keep `.env`, database files, and `node_modules` out of Git.
- Do not commit real credentials or secrets.

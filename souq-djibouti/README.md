# PLACERAMBO (Souq Djibouti)

Fully functional responsive classifieds marketplace for Djibouti, with no login required.

## Features
- Instant posting without registration.
- Category pages, listing detail page, search page, post ad page, admin dashboard.
- Djibouti phone validation and WhatsApp deep links.
- Image uploads (local `/frontend/uploads`) via Multer.
- Full-text search across title, description, and location.
- Reporting abuse flow and admin moderation queue.
- Auto-expire support through `expiresAt` and maintenance endpoint.
- French/Arabic i18n object.
- SEO metadata and Open Graph tags on listing detail pages.

## Tech Stack
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js + Express
- Database: MongoDB + Mongoose

## Project structure
See folders:
- `frontend/` (pages, JS, CSS)
- `backend/` (server, routes, models, middleware, utils)
- `seed.js`

## Setup (local)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure env:
   ```bash
   cp backend/.env.example backend/.env
   ```
3. Run MongoDB locally (or point `MONGODB_URI` to Atlas).
4. Seed data (20 realistic demo listings):
   ```bash
   npm run seed
   ```
5. Start app:
   ```bash
   npm run dev
   ```
6. Open:
   - Home: `http://localhost:4000`
   - Post ad: `http://localhost:4000/post`
   - Admin: `http://localhost:4000/admin`

## Environment variables
- `PORT`: server port (default `4000`)
- `MONGODB_URI`: MongoDB connection string
- `ADMIN_SECRET`: admin password (used by `/api/admin/*`)

## Deploy notes
### Render / Railway
- Build command: `npm install`
- Start command: `npm start`
- Add env variables from `.env.example`
- Use managed MongoDB instance (Atlas recommended)

### Vercel
- Best deployed as Node serverless with one API entrypoint; for this Express app use Render/Railway directly or wrap with Vercel Node runtime config.

## API routes
- `GET /api/listings`
- `GET /api/listings/:id`
- `GET /api/listings/category/:slug`
- `GET /api/search?q=&category=`
- `POST /api/listings` (multipart/form-data)
- `POST /api/listings/:id/report`
- `DELETE /api/listings/:id?token=`
- `GET /api/admin/stats` (requires `x-admin-password`)

## Progressive enhancement
- Core browsing works with plain links and server-rendered static pages.
- JavaScript enhances filtering, live counters, previews, and async interactions.

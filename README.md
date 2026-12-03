# FIU Student Health Resource Hub

A React and Vite application for finding FIU student health and wellness resources.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`, set `MONGODB_URI` to the connection string from MongoDB Atlas, and set `ADMIN_API_KEY` to a long, unique secret. Do not commit `.env`.
3. Start the API in one terminal:

   ```sh
   npm run server
   ```

4. If the `resources` collection is empty, seed the sample resources:

   ```sh
   npm run seed
   ```

5. Start the frontend in a second terminal:

   ```sh
   npm run dev
   ```

6. Open the local URL printed by Vite (by default, <http://localhost:5173>).

## Other commands

- `npm run build` — type-check and create a production build in `dist/`.
- `npm run preview` — serve the production build locally after running `npm run build`.
- `npm test` — run API tests.

## App URLs

- `/` — Home
- `/resources` — Resource directory. Optional `q` and `type` query parameters preserve searches and category filters.
- `/resources/:resourceId` — Resource details (for example, `/resources/1`)
- `/contact` — Contact numbers
- `/faculty` — General guidance and official FIU resource links for faculty and staff
- `/admin` — Resource editing and review/issue tracking (requires `ADMIN_API_KEY`)

The app uses client-side routes. Production web servers must serve `index.html` as the fallback for these paths so direct links and page refreshes work.

## MongoDB API (local development)

The resource directory loads data from the Express API, which reads active resource documents from MongoDB. Configure `MONGODB_URI` in `.env`; never commit `.env` or paste database credentials into source files. The seed command only inserts missing IDs and does not overwrite existing records.

If the API is unavailable or MongoDB has no active resource records, the frontend displays the bundled resources from `data/resources.seed.json`. Run `npm run seed` after the MongoDB connection is working to populate the database and enable live updates and administration.

The API also exposes `/api/health`, `/api/resources`, `/api/resources/popular`, `/api/resources/:id`, `/api/resources/search`, `/api/resources/keyword`, and `/api/resources/audience`. Resource documents should follow the shape in `data/resources.seed.json`. The API listens on port 3000; the Vite website is normally on port 5173.

Resource views and matching searches are counted in aggregate without storing search phrases or student identities. Recent searches are kept in the user's browser storage and can be cleared from the search UI. The admin page flags resources with no review date or a review date older than one year, and records department contact and correction status for reported issues.

The admin API key is intended for local development and prototype use. Use HTTPS for any remote environment, keep the key server-side, and replace this mechanism with FIU single sign-on before production use.

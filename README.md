# Wander India — Tour Booking Platform

A full-stack travel discovery and booking starter built with React 19, TypeScript, Vite, Express, MongoDB and Mongoose.

## Features
- Responsive destination discovery, search and category filters
- Tour detail pages with itinerary highlights and estimated pricing
- Preference-based recommendation endpoint (`POST /api/recommendations`)
- Express REST API and MongoDB/Mongoose models
- JWT registration/login with bcrypt password hashing
- Authenticated booking creation, booking history and cancellation for pending bookings

## Requirements
- Node.js 20+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Run locally
1. Extract the project and open its folder in VS Code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your environment file:
   ```bash
   cp .env.example .env
   ```
4. Ensure MongoDB is running. For Atlas, replace `MONGODB_URI` in `.env` with your connection string.
5. Seed the sample tour packages:
   ```bash
   node server/seed.js
   ```
6. Start frontend and backend together:
   ```bash
   npm run dev
   ```
7. Open `http://localhost:5173`. API runs on `http://localhost:5000`.

## Main API routes
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| GET | `/api/tours` | List/search/filter tours |
| GET | `/api/tours/:id` | Tour detail |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user (JWT) |
| POST | `/api/bookings` | Create booking (JWT) |
| GET | `/api/bookings/my` | User booking history (JWT) |
| PATCH | `/api/bookings/:id/cancel` | Cancel pending booking (JWT) |
| POST | `/api/recommendations` | Recommend tours by budget/interests/destination |

### Recommendation request example
```json
{
  "budget": 16000,
  "interests": ["Nature", "Adventure"],
  "destination": ""
}
```

## Important implementation notes
- The current React UI uses local sample tour data so the experience can be previewed without MongoDB. The Express API and seed script are included separately.
- The booking card currently demonstrates the booking flow locally. To persist bookings, connect the detail page form to `POST /api/bookings` after registration/login and send `Authorization: Bearer <token>`.
- This is a portfolio/demo project, not a production travel agency. Before real payments or customer use, add payment gateway integration, email verification, rate limiting, input validation, CSRF/security headers, logging, booking inventory/availability checks, cancellation/refund rules and privacy/terms pages.
- Do not commit `.env` or real credentials to GitHub.

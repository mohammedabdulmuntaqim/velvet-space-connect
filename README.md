# Velvet Space Connect

**Discover Spaces. Connect People. Book Experiences.**

A full-stack property rental and booking marketplace for villas, farm houses, cabins, rooms, flats, PG accommodation, and shops. Guests search and send booking requests, owners manage listings and requests, and an admin reviews everything. It includes a text and voice AI assistant and natural-language search.

**Live site:** https://velvet-space-connect.vercel.app

> The backend runs on a free plan. If the site has been idle, the first request can take up to a minute. Please wait a moment.
> The listings are sample data for demonstration. No payments are taken.

## Try it

| Role | Email | Password |
|---|---|---|
| Customer | `velvetspaceconnect1+customer@gmail.com` | `Demo@12345` |
| Owner | `velvetspaceconnect1+owner@gmail.com` | `Demo@12345` |

Demo accounts cannot change their name, phone, or password, so everyone can use them. The admin panel is not shared. See the screenshots below.

**As the customer:**
- Search with filters, or type a sentence such as "villa in Hyderabad for 6 guests under 15000".
- Save spaces with the heart, and open your wishlist.
- Pick dates on a listing, see the price, and send a booking request.
- Open a confirmed booking to see the contact buttons (Call, WhatsApp, Email).
- Try the voice assistant (Chrome or Edge).

**As the owner:**
- Open the dashboard: listings, statistics, and the booking chart.
- Open **Booking requests** and accept or reject one.
- Add a listing and try **Write with AI** for the description.

## Screenshots

| Home | Home (night mode) |
|---|---|
| ![Home](docs/screenshots/home-light.png) | ![Home night](docs/screenshots/home-dark.png) |

| Explore | AI search |
|---|---|
| ![Explore](docs/screenshots/explore.png) | ![AI search](docs/screenshots/ai-search.png) |

| Property page | Confirmed booking |
|---|---|
| ![Property](docs/screenshots/property.png) | ![Booking](docs/screenshots/booking-confirmed.png) |

| Owner dashboard | Booking requests |
|---|---|
| ![Owner](docs/screenshots/owner-dashboard.png) | ![Requests](docs/screenshots/owner-requests.png) |

| Admin overview | Listing review |
|---|---|
| ![Admin](docs/screenshots/admin-overview.png) | ![Review](docs/screenshots/admin-review.png) |

| Mobile home | Mobile explore |
|---|---|
| ![Mobile home](docs/screenshots/mobile-home.png) | ![Mobile explore](docs/screenshots/mobile-explore.png) |

## Features

**Guests**
- Search by place, type, price (nightly or monthly), guests, bedrooms, rating, amenities, and dates. Filters live in the URL, so any search can be shared.
- Booking requests with a server-calculated price, overlap checks, and cancellation policies (Flexible, Moderate, Strict).
- Wishlist, reviews for completed stays, notifications, and email updates.
- Contact details of the owner appear only after a booking is confirmed.

**Owners**
- Add, edit, hide, and delete listings with up to 30 photos (stored on Cloudinary and delivered in optimized sizes).
- Accept or reject requests, and cancel before check-in.
- Dashboard with statistics and a chart.

**Admin**
- Approve, reject (with a reason), or remove listings. Suspend or reactivate accounts. Delete reviews.
- Analytics: totals, six-month charts, top listings, and an activity feed.

**AI features (Google Gemini)**
- A text and voice assistant that opens pages and runs searches. A rules-first parser handles simple commands, and the AI only handles complicated sentences. Its output is validated and never trusted.
- Natural-language search that turns a sentence into filters.
- A description writer for owners (a draft the owner edits and approves).
- Rule-based recommendations with a short AI explanation.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Tailwind CSS, Context API with `useReducer`, React Hook Form, Zod, Axios |
| Backend | Node.js, Express 5, Mongoose, Zod, JWT in HTTP-only cookies, bcryptjs, Helmet, express-rate-limit |
| Database | MongoDB Atlas |
| Services | Cloudinary (images), Brevo (email), Google Gemini (AI) |
| Hosting | Vercel (frontend), Render (backend) |

## Architecture

```mermaid
flowchart LR
  Browser --> Vercel["Vercel: React app"]
  Vercel -->|"/api rewrite"| Render["Render: Express API"]
  Render --> Atlas[("MongoDB Atlas")]
  Render --> Cloudinary["Cloudinary: photos"]
  Render --> Gemini["Gemini: AI"]
  Render --> Brevo["Brevo: email"]
```

The frontend host forwards `/api` to the backend, so the browser talks to one website. This keeps login cookies working in every browser, including Safari.

## Data model

- A **User** (customer, owner, or admin) owns many **Properties** (owners).
- A **Booking** links one customer, one property, and its owner. It keeps a copy of the property and contact details at booking time.
- A **Review** belongs to one completed booking.
- A **Wishlist** entry links a customer and a property.
- **Notifications**, **Sessions** (hashed refresh tokens), and **OTP codes** belong to a user.

## API overview

| Group | Purpose |
|---|---|
| `/api/auth` | Register with email code, log in, refresh, log out, forgot password, profile |
| `/api/properties` | Public search and details, owner management, admin status |
| `/api/bookings` | Price quote, requests, accept, reject, cancel, owner statistics |
| `/api/wishlist` | Save and remove spaces |
| `/api/reviews` | Reviews for completed stays |
| `/api/notifications` | In-app notifications |
| `/api/ai` | Assistant, search, description writer, recommendations |
| `/api/admin` | Statistics, users, listings, bookings, reviews |
| `/api/contact` | Contact form |

## Security

- Passwords are hashed. Login uses a short-lived access cookie and a rotating, hashed refresh token (HTTP-only, secure).
- Every input is validated on the server with Zod. Permissions are checked on the server for each role.
- Rate limits protect login, codes, the AI, the contact form, and the whole API.
- Helmet headers, a strict CORS rule, and a start-up check that stops the server if a secret is missing or weak.
- The AI can only open a fixed list of pages, never trusts its own output, and never receives personal contact details.

## Run it locally

You need Node.js 20 or newer and a free MongoDB Atlas database.

```bash
git clone https://github.com/YOUR-USERNAME/velvet-space-connect.git
cd velvet-space-connect

cd backend
npm install
cp .env.example .env      # then fill in the values
npm run seed:admin
npm run dev

# in a second terminal
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`. While `EMAIL_USER` is empty, emails and verification codes print in the backend terminal.

**Useful scripts (backend):** `npm test` (automatic tests), `npm run test:api` (checks which role may call which API), `npm run seed:test` (four verified test accounts), `npm run mark:demo` (marks demo accounts).

## Decisions and limits

- **No online payments, by design.** The price is an estimate. Guests and owners agree on payment directly.
- **Login uses a password only.** An email code is used at registration and for password reset.
- **Free hosting:** the backend sleeps when idle (a monitor pings it), and email from a free Gmail sender can land in Spam.
- **Voice input** works in Chrome and Edge.
- Recommendations are rule-based. They are not a machine-learning model.

## Author

**Mohammed Abdul Muntaqim**: [GitHub](https://github.com/mohammedabdulmuntaqim) | [LinkedIn](https://www.linkedin.com/in/mohammedabdulmuntaqim/)
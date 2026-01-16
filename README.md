# FlyAndEarn

A web application connecting travellers with buyers for international product delivery. Travellers can earn money by delivering products during their trips, while buyers can get products from abroad at better prices.

## Features

### For Travellers
- Create and manage trip listings
- Specify destinations, dates, and accepted product categories
- Receive and respond to delivery requests
- Chat with buyers in-app

### For Buyers
- Create product requests with details and budget
- Browse available trips by destination
- Send requests to travellers
- Track request status and communicate with travellers

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Custom JWT-based auth with httpOnly cookies
- **Icons**: Lucide React

## Prerequisites

- Node.js 18+ or Bun
- Docker and Docker Compose (for PostgreSQL)
- pnpm (recommended) or npm

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd flyandearn-app
pnpm install
```

### 2. Start Database

```bash
docker compose up -d
```

This starts PostgreSQL on port 5432.

### 3. Setup Database

```bash
# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:push

# Seed database with test data
pnpm db:seed
```

### 4. Start Development Server

```bash
pnpm dev
```

The app will be available at http://localhost:3000

## Test Accounts

After running the seed script, these accounts are available:

| Role | Email | Password |
|------|-------|----------|
| Traveller | traveller@test.com | password123 |
| Buyer | buyer@test.com | password123 |
| Traveller | traveller2@test.com | password123 |
| Buyer | buyer2@test.com | password123 |

## Key Routes

### Public
- `/` - Landing page
- `/auth/login` - Login
- `/auth/register` - Registration

### Traveller Dashboard
- `/dashboard/traveller` - Dashboard overview
- `/dashboard/traveller/trips` - My trips
- `/dashboard/traveller/trips/new` - Create new trip
- `/dashboard/traveller/matches` - Incoming requests

### Buyer Dashboard
- `/dashboard/buyer` - Dashboard overview
- `/dashboard/buyer/requests` - My requests
- `/dashboard/buyer/requests/new` - Create new request
- `/dashboard/buyer/browse` - Browse available trips
- `/dashboard/buyer/matches` - My matches/requests sent

### Shared
- `/matches/[id]` - Match detail with messaging

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Trips
- `GET /api/trips` - List all trips (with filters)
- `POST /api/trips` - Create trip (traveller only)
- `GET /api/trips/[id]` - Get trip details
- `PATCH /api/trips/[id]` - Update trip (owner only)
- `DELETE /api/trips/[id]` - Delete trip (owner only)

### Product Requests
- `GET /api/requests` - List all requests (with filters)
- `POST /api/requests` - Create request (buyer only)
- `GET /api/requests/[id]` - Get request details
- `PATCH /api/requests/[id]` - Update request (owner only)
- `DELETE /api/requests/[id]` - Delete request (owner only)

### Matches
- `GET /api/matches` - List user's matches
- `POST /api/matches` - Create match (buyer only)
- `GET /api/matches/[id]` - Get match details
- `PATCH /api/matches/[id]` - Update match status

### Messages
- `GET /api/messages?matchId=xxx` - Get messages for a match
- `POST /api/messages` - Send a message

## Running Tests

```bash
# Unit/Integration tests
pnpm test

# E2E tests (requires app running)
pnpm test:e2e
```

## Project Structure

```
flyandearn-app/
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed script
├── src/
│   ├── app/
│   │   ├── api/          # API routes
│   │   ├── auth/         # Auth pages
│   │   ├── dashboard/    # Dashboard pages
│   │   │   ├── buyer/
│   │   │   └── traveller/
│   │   └── matches/      # Match detail page
│   ├── components/       # React components
│   └── lib/              # Utilities
│       ├── auth.ts       # JWT auth
│       ├── prisma.ts     # Prisma client
│       ├── rate-limit.ts # Rate limiting
│       ├── utils.ts      # Helpers
│       └── validations.ts # Zod schemas
├── tests/
│   └── integration/      # Integration tests
├── docker-compose.yml    # PostgreSQL setup
└── package.json
```

## Security Features

- Password hashing with bcrypt (12 rounds)
- JWT tokens stored in httpOnly cookies
- Rate limiting on login endpoint (5 attempts per 15 minutes)
- Server-side authorization checks on all protected routes
- Input validation with Zod on all API endpoints
- CSRF protection via SameSite cookie attribute

## Currency

The default currency is EUR. Users can select EUR, USD, GBP, or PLN when creating product requests.

## Development Commands

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm db:generate  # Generate Prisma client
pnpm db:push      # Push schema to database
pnpm db:migrate   # Run migrations
pnpm db:seed      # Seed database
pnpm db:studio    # Open Prisma Studio
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/flyandearn?schema=public"
JWT_SECRET="your-secret-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Checklist

- [x] User registration with role selection (TRAVELLER/BUYER)
- [x] User login with session management
- [x] Password hashing (bcrypt)
- [x] Rate limiting on login
- [x] Travellers can create/edit/delete trips
- [x] Buyers can create/edit/delete product requests
- [x] Buyers can browse trips
- [x] Buyers can send requests to travellers
- [x] Travellers can accept/decline requests
- [x] In-app messaging for matched parties
- [x] Role-based access control
- [x] Input validation with Zod
- [x] Server-side authorization
- [x] Docker Compose for PostgreSQL
- [x] Prisma migrations and seed script
- [x] Integration tests
- [x] Responsive UI with Tailwind CSS

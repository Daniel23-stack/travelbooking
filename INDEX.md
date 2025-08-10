### Travel Booking App — Project Index

This file is a quick-reference map of the repository: structure, entry points, scripts, services, and data models.

## Top-level layout
```
travel-booking-app/
├─ client/                 # React web app (Tailwind, Apollo Client)
├─ server/                 # Node GraphQL API (Apollo Server)
├─ prisma/                 # Prisma schema
├─ docker-compose.yml      # Client, server, Postgres services
└─ README.md               # Project documentation
```

## Services and ports
- **client**: React dev server on `http://localhost:3000`
- **server**: GraphQL API on `http://localhost:4000/graphql`
- **db**: Postgres on `localhost:5432`

Compose environment (from `docker-compose.yml`):
```
POSTGRES_USER=user
POSTGRES_PASSWORD=password
POSTGRES_DB=travel_booking
DATABASE_URL=postgresql://user:password@db:5432/travel_booking
```

## Client (React)
- **Entry**: `client/src/index.tsx`
- **App**: `client/src/App.tsx`
- **Routes**:
  - `/` → `HomePage`
  - `/itinerary` → `ItineraryPage`
  - `/booking` → `BookingPage`
- **Notable deps**: `react`, `apollo-client` (v2), `graphql`, `tailwindcss`, `stripe`, `idb`
- **Scripts** (in `client/package.json`):
  - `start`: `react-scripts start`
  - `build`: `react-scripts build`
  - `test`: `react-scripts test`
  - `eject`: `react-scripts eject`

## Server (Node + GraphQL)
- **Entry**: `server/src/index.ts`
- **GraphQL path**: `/graphql` (via `apollo-server-express` integration)
- **Notable deps**: `apollo-server` (declared), `graphql`, `pg`, `prisma`, `stripe`
- **Scripts** (in `server/package.json`):
  - `dev`: `ts-node-dev src/index.ts`
  - `start`: `ts-node src/index.ts`
  - `build`: `tsc`

Notes:
- The server code imports `express`, `apollo-server-express`, and `typeorm`, but these are not listed in `server/package.json`. Add these if you intend to run the current code:
  - `express`, `apollo-server-express`, `typeorm`

## Data model (Prisma)
Defined in `prisma/schema.prisma`:
- **User**: `id`, `email`, `password`, relation: `itineraries`
- **Itinerary**: `id`, `userId`, `title`, `flights[]`, `hotels[]`, timestamps, relation: `user`
- **Flight**: `id`, `itineraryId`, `flightNumber`, `departure`, `arrival`, `airline`, relation: `itinerary`
- **Hotel**: `id`, `itineraryId`, `name`, `checkIn`, `checkOut`, relation: `itinerary`

## Quickstart
Local (without Docker):
```
cd server && npm install
cd ../client && npm install

# Start API (in ./server)
npm run start

# Start Web (in ./client)
npm run start
```

Docker (with Postgres):
```
docker compose up --build -d
```

## Useful paths
- Client UI: `client/src/{components,pages,graphql,utils}`
- Server API: `server/src/{schema,resolvers,models,utils}`
- Prisma schema: `prisma/schema.prisma`

## Observability
- Server logs to stdout on startup with the full GraphQL URL, e.g. `http://localhost:4000/graphql`.



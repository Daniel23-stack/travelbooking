# Travel Booking & Itinerary Builder

## Overview
This project is a custom travel planning platform that supports flights, hotels, and user itineraries. It allows users to create, manage, and book their travel plans seamlessly.

## Tech Stack
- **Frontend**: React, Tailwind CSS
- **Backend**: Node.js, GraphQL
- **Database**: PostgreSQL
- **Offline Support**: IndexedDB
- **Payment Integration**: Stripe
- **Third-party APIs**: Amadeus, Skyscanner

## Features
- Advanced filtering and relationships through GraphQL APIs.
- Local saving of user itinerary drafts using IndexedDB for offline access.
- Real-time data fetching from third-party APIs for flights and hotels.
- Secure payment processing integrated with Stripe.

## Project Structure
```
travel-booking-app
├── client                # Frontend application
│   ├── src               # Source files for React app
│   │   ├── components     # Reusable React components
│   │   ├── pages          # Main application pages
│   │   ├── graphql        # GraphQL queries and mutations
│   │   ├── utils          # Utility functions
│   │   ├── App.tsx        # Main application component
│   │   └── index.tsx      # Entry point of the React application
│   ├── public             # Static assets
│   ├── tailwind.config.js  # Tailwind CSS configuration
│   ├── package.json       # Client-side dependencies and scripts
│   └── tsconfig.json      # TypeScript configuration
├── server                # Backend application
│   ├── src               # Source files for Node.js app
│   │   ├── resolvers      # GraphQL resolvers
│   │   ├── models         # Data models
│   │   ├── schema         # GraphQL schema definitions
│   │   ├── index.ts       # Entry point of the server application
│   │   └── utils          # Utility functions
│   ├── package.json       # Server-side dependencies and scripts
│   └── tsconfig.json      # TypeScript configuration
├── prisma                # Prisma setup
│   └── schema.prisma      # Prisma schema definition
├── README.md             # Project documentation
└── docker-compose.yml     # Docker configuration
```

## Getting Started

### Prerequisites
- Node.js
- PostgreSQL
- Docker (optional, for containerized setup)

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd travel-booking-app
   ```

2. Install dependencies for the client:
   ```
   cd client
   npm install
   ```

3. Install dependencies for the server:
   ```
   cd server
   npm install
   ```

4. Set up the database:
   - Create a PostgreSQL database and update the connection settings in the server configuration.

5. Run the application:
   - Start the server:
     ```
     cd server
     npm run start
     ```
   - Start the client:
     ```
     cd client
     npm run start
     ```

### Usage
- Access the application in your browser at `http://localhost:3000`.
- Follow the on-screen instructions to create and manage your travel itineraries.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License.
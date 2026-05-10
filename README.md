# Portfolio Tracker API

A RESTful API built with Express + TypeScript for tracking investment holdings, calculating portfolio performance, and analyzing allocation. Features full CRUD operations, input validation, and comprehensive test coverage with Jest + Supertest.

## Features

- **Full CRUD** for investment holdings (create, read, update, delete)
- **Portfolio metrics** — current value, profit/loss, percentage returns
- **Portfolio summary** — total value, allocation breakdown, top/worst performers
- **Input validation** middleware with detailed error messages
- **Mock price service** simulating real market data
- **50+ tests** covering API endpoints, business logic, and data store

## Tech Stack

- **Express.js** + **TypeScript** (strict mode)
- **Jest** + **Supertest** (API integration testing)
- **uuid** for ID generation

## Getting Started

```bash
# Install dependencies
npm install

# Run development server (with hot reload)
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

The server starts at `http://localhost:3000`.

## API Endpoints

### Holdings

| Method   | Endpoint                | Description              |
|----------|-------------------------|--------------------------|
| `GET`    | `/api/holdings`         | List all holdings        |
| `GET`    | `/api/holdings/:id`     | Get single holding       |
| `GET`    | `/api/holdings/summary` | Portfolio summary        |
| `POST`   | `/api/holdings`         | Create new holding       |
| `PUT`    | `/api/holdings/:id`     | Update holding           |
| `DELETE` | `/api/holdings/:id`     | Delete holding           |
| `GET`    | `/health`               | Health check             |

### Create Holding

```bash
curl -X POST http://localhost:3000/api/holdings \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "AAPL",
    "name": "Apple Inc",
    "quantity": 10,
    "buyPrice": 150.00,
    "buyDate": "2024-01-15"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-...",
    "symbol": "AAPL",
    "name": "Apple Inc",
    "quantity": 10,
    "buyPrice": 150,
    "buyDate": "2024-01-15",
    "currency": "USD",
    "currentPrice": 195.50,
    "currentValue": 1955.00,
    "totalCost": 1500.00,
    "profitLoss": 455.00,
    "profitLossPercent": 30.33,
    "daysSincepurchase": 480
  }
}
```

### Portfolio Summary

```bash
curl http://localhost:3000/api/holdings/summary
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalValue": 5230.50,
    "totalCost": 4200.00,
    "totalProfitLoss": 1030.50,
    "totalProfitLossPercent": 24.54,
    "holdingCount": 3,
    "topPerformer": { "symbol": "NVDA", "profitLossPercent": 45.2 },
    "worstPerformer": { "symbol": "TSLA", "profitLossPercent": -8.5 },
    "allocationBySymbol": { "AAPL": 37.4, "NVDA": 42.1, "TSLA": 20.5 }
  }
}
```

### Validation

The API validates all inputs and returns clear error messages:

```json
{
  "success": false,
  "error": "quantity must be greater than 0; buyDate cannot be in the future"
}
```

## Project Structure

```
├── src/
│   ├── app.ts                    # Express app setup (testable)
│   ├── server.ts                 # Server entry point
│   ├── models/
│   │   ├── types.ts              # TypeScript interfaces
│   │   └── store.ts              # In-memory data store
│   ├── routes/
│   │   └── holdings.ts           # Holdings CRUD routes
│   ├── middleware/
│   │   └── validation.ts         # Input validation
│   └── utils/
│       ├── portfolio.ts          # Portfolio calculations
│       └── prices.ts             # Mock price service
├── __tests__/
│   ├── routes/
│   │   └── holdings.test.ts      # API integration tests (supertest)
│   └── utils/
│       ├── portfolio.test.ts     # Calculation unit tests
│       └── store.test.ts         # Data store unit tests
├── jest.config.js
├── tsconfig.json
└── package.json
```

## Architecture Decisions

- **App/Server separation** — `app.ts` exports the Express app without starting a server, so tests can use `supertest` without port conflicts
- **Dependency injection** — routes accept a `HoldingStore` instance, so each test suite gets an isolated store
- **Mock price service** — deterministic pricing based on symbol hash allows tests to be predictable while simulating real market behaviour
- **Validation middleware** — separated from route handlers for reusability and cleaner code

## Test Coverage

| Area | Tests | What's covered |
|------|-------|----------------|
| API routes | 25 | Full CRUD, validation errors, 404s, enriched responses |
| Portfolio calcs | 12 | Metrics, summary, edge cases, allocation |
| Data store | 9 | CRUD operations, edge cases, isolation |

## License

MIT

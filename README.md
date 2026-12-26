# Hotel Offer Orchestrator

**Author:** Shriya Chaturvedi  
**Stack:** Node.js, TypeScript, Express, Temporal, Redis, Docker Compose

A backend service that fetches hotel offers from two mock suppliers concurrently, selects the cheapest offer per hotel name, persists the de-duplicated result in Redis, and filters results by price using Redis sorted sets.

## Architecture

1. `GET /api/hotels` validates the city and optional price bounds.
2. The API starts a Temporal workflow and waits for its result.
3. The workflow calls Supplier A and Supplier B activities concurrently with `Promise.all`.
4. The workflow deduplicates case-insensitively by hotel name and keeps the lower price. A hotel returned by only one supplier is retained.
5. A Temporal activity saves the selected offers in a Redis sorted set. The price is the score.
6. The API runs `ZRANGEBYSCORE` in Redis to apply `minPrice` / `maxPrice`, then returns the matching JSON array.

Temporal runs separately from the Express API. Redis data expires after the configured TTL (default one hour).

## Requirements

- Docker Desktop / Docker Engine with Docker Compose
- Or Node.js 22+, npm, Redis and a Temporal dev server for local non-Docker development

## Run with Docker Compose

```bash
docker compose up --build
```

Services:
- API: http://localhost:3000
- Temporal Web UI: http://localhost:8233
- Redis: localhost:6379

Check service health:

```bash
curl http://localhost:3000/health
```

## API examples

Get the best offer per hotel in Delhi:

```bash
curl "http://localhost:3000/api/hotels?city=delhi"
```

Filter offers from ₹5,000 to ₹6,000:

```bash
curl "http://localhost:3000/api/hotels?city=delhi&minPrice=5000&maxPrice=6000"
```

A city with no mock listings:

```bash
curl "http://localhost:3000/api/hotels?city=mumbai"
```

Mock supplier endpoints:

```bash
curl "http://localhost:3000/supplierA/hotels?city=delhi"
curl "http://localhost:3000/supplierB/hotels?city=delhi"
```

## Example Delhi response

```json
[
  { "name": "City Palace", "price": 4800, "supplier": "Supplier B", "commissionPct": 18 },
  { "name": "Holtin", "price": 5340, "supplier": "Supplier B", "commissionPct": 20 },
  { "name": "Radison", "price": 5900, "supplier": "Supplier A", "commissionPct": 13 },
  { "name": "The Grand", "price": 7200, "supplier": "Supplier A", "commissionPct": 15 }
]
```

## Redis implementation

Offers are stored in a sorted set named `hotels:`. Each member is the serialized selected offer and its score is the numeric price. The API uses:

```redis
ZRANGEBYSCORE hotels:delhi 5000 6000
```

This ensures the price-range filtering happens inside Redis. A fresh workflow refreshes the city cache on every request so supplier changes are reflected.

## Postman

Import `postman/Hotel-Offer-Orchestrator.postman_collection.json` into Postman. It includes Delhi offers (overlapping hotel names), Delhi price-range filter, a city with no results, supplier mock endpoints, and a health check.

## Local development without Docker

1. Start Redis and a Temporal dev server.
2. Copy `.env.example` to `.env` and adjust hostnames to `localhost`.
3. Install dependencies and compile:

```bash
npm install
npm run build
```

4. In separate terminals run:

```bash
npm run start:api
npm run start:worker
```

## Error handling and operational notes

- Query validation returns HTTP 400 for missing city, invalid prices, or `minPrice > maxPrice`.
- Supplier activities have a 5-second HTTP timeout and Temporal retries activity failures up to three attempts.
- API errors return HTTP 502 with a message; server logs contain the error.
- `/health` checks Redis, Temporal and both supplier endpoints and returns 503 if any dependency is unhealthy.
- For production, use authentication, structured logging, metrics/tracing, secrets management, circuit breakers, and a deployment strategy for Temporal/Redis rather than the included development server.

# API reference

Base URL: `/api/v1` — `http://localhost:5000/api/v1` in development.

Every response uses one of two envelopes:

```jsonc
// success
{ "success": true, "data": { }, "message": "optional", "meta": { } }

// failure
{ "success": false, "message": "Item not found", "code": "ITEM_NOT_FOUND", "errors": [] }
```

`errors` is present on validation failures and lists `{ field, message }` pairs.

## Error codes

| Code                | Status | Meaning                                    |
| ------------------- | ------ | ------------------------------------------ |
| `BAD_REQUEST`       | 400    | Malformed request                          |
| `INVALID_ID`        | 400    | A path parameter is not a valid ObjectId   |
| `UNAUTHORIZED`      | 401    | No or invalid session                      |
| `TOKEN_EXPIRED`     | 401    | Access token expired — refresh and retry   |
| `FORBIDDEN`         | 403    | Authenticated, but not allowed             |
| `NOT_FOUND`         | 404    | Resource does not exist                    |
| `ROUTE_NOT_FOUND`   | 404    | No route matches that method and path      |
| `CONFLICT`          | 409    | Already exists                             |
| `DUPLICATE_KEY`     | 409    | Unique index violated                      |
| `VALIDATION_ERROR`  | 422    | Request failed schema validation           |
| `RATE_LIMITED`      | 429    | Too many requests                          |
| `INTERNAL_ERROR`    | 500    | Unexpected failure                         |

---

## Health — Phase 0

### `GET /health`

Reports whether the API is up and whether it can reach MongoDB. Returns **200** when the database
is connected and **503** when it is not, so it can be used as a deployment health probe.

```jsonc
{
  "success": true,
  "message": "CUET Lost and Found API",
  "data": {
    "status": "ok",
    "environment": "development",
    "database": "connected",
    "uptimeSeconds": 42,
    "timestamp": "2026-08-18T13:30:53.747Z"
  }
}
```

### `GET /health/meta`

The category, item-type and campus-location lists. The frontend builds its dropdowns from this so
the two sides cannot drift apart.

```jsonc
{
  "success": true,
  "data": {
    "itemTypes": ["lost", "found"],
    "categories": ["Electronics", "Mobile Phone", "…"],
    "places": ["Academic Building 1", "Central Library", "…"]
  }
}
```

---

## Coming next

Endpoints are documented here as each phase lands.

| Phase | Adds                                                        |
| ----- | ----------------------------------------------------------- |
| 1     | `/auth`, `/users`                                           |
| 2–3   | `/items`, `/items/returned`                                 |
| 4     | `/claims`                                                   |
| 5     | `/conversations`, `/notifications`                          |
| 6     | `/admin`                                                    |
| 8     | `/ai`                                                       |

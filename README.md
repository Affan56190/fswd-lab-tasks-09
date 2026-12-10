# Lab 9 — TechNest request lifecycle API

This independent NestJS implementation adds middleware, an administrator guard, a response-timing interceptor, DTO validation, and a consistent exception filter to the modular TechNest API.

## Run

```powershell
npm install
npm start
npm test
```

Default API: `http://localhost:3000/api`.

| Area | Routes |
|---|---|
| Products | `GET /products`, `GET /products/categories`, `GET/POST /products`, `GET/PUT/DELETE /products/:id` |
| Reviews | `GET/POST /products/:productId/reviews` |
| Cart | `GET/POST/DELETE /cart`, `PUT/DELETE /cart/:productId` |
| Orders | `GET/POST /orders`, `GET /orders/:id`, `POST /orders/:id/cancel` |

Product listing supports search, category, price range, stock filter, and sorting. Checkout stores item-price snapshots, checks stock, applies optional `FSWD10` discount, and cancellation returns stock for pending orders.

The request pipeline is logged in order (set `FLOW_LOG=off` to silence it). Product create/update/delete routes require `x-role: admin`. Errors include `statusCode`, `message`, `path`, and `timestamp`; successful responses carry `X-Response-Time`.

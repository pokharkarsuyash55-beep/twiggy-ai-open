# Twiggy Genie

AI-powered food ordering assistant built with the MERN stack and Model Context Protocol (MCP).

## Project Overview

Twiggy Genie helps users discover restaurants, browse menus, manage a shopping cart, preview orders, and interact with commerce operations through an authenticated MCP server.

The project focuses on safe food ordering with dietary preferences, allergen restrictions, budget validation, and order confirmation safeguards.

## Live Application

- Frontend: https://twiggy-genie-bice-one-78.vercel.app
- Commerce API: https://twiggy-genie-api-73oc.onrender.com
- API Health: https://twiggy-genie-api-73oc.onrender.com/api/health
- MCP Server: https://twiggy-genie-mcp-bqaf.onrender.com
- MCP Health: https://twiggy-genie-mcp-bqaf.onrender.com/health
- MCP Endpoint: https://twiggy-genie-mcp-bqaf.onrender.com/mcp

## Technology Stack

- MongoDB Atlas
- Express.js
- React
- Node.js
- Vite
- Model Context Protocol SDK
- Zod
- JWT authentication

## Features

- Direct access to the Genie web application
- Connect to Twiggy Genie using the Connect button
- User authentication and profile preferences
- Profile management page for updating personal details, city, delivery address, dietary preferences, allergens, and default budget
- Restaurant discovery by city
- Menu browsing
- Dietary preference validation
- Allergen restriction validation
- Cart management
- Order preview and confirmation safeguards
- Order tracking and cancellation API operations
- Authenticated MCP server
- Visible assistant tool activity
- Backend API evaluation suite

## Profile API

The application provides authenticated profile management through these endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/profile` | Retrieve the authenticated user's profile |
| PUT | `/api/profile` | Update the authenticated user's profile |

The profile supports:

- Full name
- Dietary preference
- Allergens to avoid
- City
- Delivery address
- Latitude and longitude
- Default budget

Both endpoints require JWT bearer-token authentication.

## MCP Commerce Tools

The MCP server exposes these eight tools:

1. `search_restaurants`
2. `get_menu`
3. `add_to_cart`
4. `view_cart`
5. `preview_order`
6. `place_order`
7. `track_order`
8. `cancel_order`

The MCP server uses Streamable HTTP transport and bearer-token authentication.

## Prerequisites

- Node.js 24 or a compatible supported version
- npm
- MongoDB local instance or MongoDB Atlas connection
- Git

## Local Setup

Clone the repository:

```bash
git clone https://github.com/pokharkarsuyash55-beep/twiggy-ai-open.git
cd twiggy-ai-open
```

Install root dependencies:

```bash
npm install
```

Create the root `.env` file using `.env.example` as a reference.

Configure the API environment:

- `MONGODB_URI`
- `JWT_SECRET`
- `NODE_ENV`
- `PORT`

Start the commerce API from the project root:

```bash
npm run dev
```

The API runs on port 5000 by default.

### Frontend Setup

Open a separate terminal:

```bash
cd apps/genie
npm install
```

Create `apps/genie/.env.local` with:

```env
VITE_COMMERCE_API_URL=http://localhost:5000/api
VITE_MCP_API_URL=http://localhost:5001/mcp
```

Start the frontend:

```bash
npm run dev
```

The Vite development server normally runs on port 5173.

### MCP Server Setup

Open another terminal:

```bash
cd mcp-server
```

Set the local MCP process environment in PowerShell:

```powershell
$env:PORT="5001"
$env:FRONTEND_URL="http://localhost:5173"
$env:COMMERCE_API_URL="http://localhost:5000/api"
npm run dev
```

The MCP server runs on port 5001.

## Environment Variables

### Commerce API

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `NODE_ENV` | Application environment |
| `PORT` | API port |

### MCP Server

| Variable | Purpose |
|---|---|
| `PORT` | MCP server port |
| `FRONTEND_URL` | Allowed frontend origin |
| `COMMERCE_API_URL` | Commerce API base URL |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_COMMERCE_API_URL` | Commerce API endpoint |
| `VITE_MCP_API_URL` | MCP server endpoint |

Never commit real credentials, tokens, or environment files.

## Test Session and Authentication

The web application opens directly. Users connect to Twiggy Genie using the Connect button.

For API evaluation, a temporary authenticated session can be generated using:

`POST /api/eval/token`

Example request:

```json
{
  "diet": "veg",
  "allergens": ["peanut"],
  "city": "Pune",
  "budget": 3000
}
```

The endpoint returns a temporary bearer token for authenticated API operations.

Use the returned token in the Authorization header:

`Authorization: Bearer <token>`

The token is generated per evaluation session. No permanent test account credentials are published in this repository.

## Evaluation

The backend API evaluation report contains 40 automated test intents.

| Metric | Result |
|---|---:|
| Total tests | 40 |
| Successful tests | 40 |
| Failed tests | 0 |
| Task success rate | 100% |
| Constraint violations | 0 |
| Average API operations | 8 |
| Average latency | 140.95 ms |
| Estimated cost | $0 |

Evaluation scope includes authentication, restaurant search, menu retrieval, dietary restrictions, allergen restrictions, closed restaurant filtering, and safe rejection of empty-cart order previews.

**Evaluation limitation:** This is an automated Commerce API evaluation. It does not measure natural-language understanding or directly test the MCP server. No real orders were placed during this evaluation.

## Safety and Order Guardrails

- Dishes containing a user's declared allergens are rejected.
- Dietary restrictions are validated.
- Closed restaurants cannot be used for ordering.
- An order preview is required before order placement.
- A valid, unexpired confirmation ID is required.
- Orders above ₹2,000 require additional explicit confirmation.
- Restaurant-provided content is treated as untrusted data.

## Current Implementation Status

Implemented and tested:

- Restaurant discovery and menu retrieval
- Cart operations
- Order preview
- Authentication and profile preferences
- Profile page and profile update workflow
- Authenticated profile retrieval and update API
- MCP commerce tool registration
- Order confirmation safeguards
- Backend API evaluation suite

Limitations:

- The web assistant uses command-based intent matching rather than a full LLM-based natural-language understanding pipeline.
- No real payment gateway is integrated.
- The evaluation report measures backend API behavior, not full end-to-end conversational or MCP performance.

## AI Usage Disclosure

AI assistance was used during project planning, implementation support, debugging, and documentation. The project code and behavior were reviewed and tested during development.

## Repository Structure

```text
twiggy-ai-open/
├── apps/
│   ├── api/
│   └── genie/
├── data/
├── docs/
├── evals/
├── mcp-server/
├── packages/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## License

Developed as an educational AI food-ordering project.
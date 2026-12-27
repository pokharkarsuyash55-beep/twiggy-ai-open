# Twiggy Genie — System Architecture

## 1. Overview

Twiggy Genie is a MERN-based food ordering application with an authenticated Model Context Protocol (MCP) server.

The system separates the React frontend, Express commerce API, MCP tool server, and MongoDB database.

## 2. Architecture Diagram

```mermaid
flowchart TD
    U[User] --> F[React Frontend - Vite]
    F --> A[Express Commerce API]
    F --> M[MCP Streamable HTTP Server]
    M -->|Authenticated API Requests| A
    A --> D[(MongoDB Atlas)]

    A --> AUTH[Authentication and Profile]
    A --> REST[Restaurant and Menu Services]
    A --> CART[Cart Service]
    A --> ORD[Order and Confirmation Services]

    AUTH --> D
    REST --> D
    CART --> D
    ORD --> D

    M --> T[Eight MCP Commerce Tools]
```

## 3. Main Components

### Frontend

Location: `apps/genie`

Responsibilities:

- React-based chat interface
- User interaction and profile preferences
- Profile management page
- Updating personal details and delivery address
- Restaurant and menu discovery
- Cart display and updates
- Order preview
- Visible tool activity
- Communication with the commerce API and MCP server

Technology: React, Vite, JavaScript.

### Commerce API

Location: `apps/api`

Responsibilities:

- Authentication and profile management
- Retrieving authenticated user profiles
- Updating user profile information
- Restaurant discovery
- Menu retrieval
- Cart operations
- Order preview and placement
- Order tracking and cancellation
- Evaluation token generation
- Business-rule enforcement

Technology: Node.js, Express.js, Mongoose.

### MCP Server

Location: `mcp-server`

Responsibilities:

- Exposes commerce operations as MCP tools
- Uses Streamable HTTP transport
- Authenticates users using bearer tokens
- Communicates with the commerce API
- Applies order confirmation safeguards

The server exposes eight tools:

1. `search_restaurants`
2. `get_menu`
3. `add_to_cart`
4. `view_cart`
5. `preview_order`
6. `place_order`
7. `track_order`
8. `cancel_order`

### Database

Location: `packages/database`

Technology: MongoDB with Mongoose.

The database stores user profiles, restaurants, dishes, carts, orders, and order confirmations.

## 4. Data Model

### User

Stores:

- Name and email
- Password hash
- Dietary preference
- Allergen restrictions
- City and delivery address
- Location coordinates
- Default budget
- Account status

### Restaurant

Stores:

- Restaurant ID and name
- City and cuisine
- Description
- Location coordinates
- Rating
- Opening hours and open status
- Price band

### Dish

Stores:

- Dish ID
- Restaurant ID
- Name
- Vegetarian type
- Jain-friendly status
- Spice level
- Allergens
- Price
- Preparation time
- Rating

### Cart

Stores:

- User ID
- Restaurant ID
- Selected dishes
- Quantities
- Unit prices
- Subtotal

### Order

Stores:

- Order ID
- User ID
- Restaurant details
- Ordered items
- Subtotal
- Delivery fee
- Total amount
- Delivery address
- Current status
- Estimated delivery time
- Status history

### OrderConfirmation

Stores:

- Confirmation ID
- User ID
- Cart ID
- Restaurant ID
- Items and total
- Delivery address
- Expiration time
- Whether confirmation was used

## 5. Main Request Flow

1. The user interacts with the React frontend.
2. The frontend communicates with the commerce API and MCP server.
3. The MCP server authenticates the bearer token.
4. MCP tools call the commerce API for supported operations.
5. The API validates user preferences and business rules.
6. Mongoose accesses MongoDB.
7. Results return to the frontend for display.

### Profile Management Flow

1. The user opens the My Profile page in the React frontend.
2. The frontend requests the authenticated user's profile using `GET /api/profile`.
3. The API verifies the JWT bearer token through authentication middleware.
4. The profile controller retrieves the user's information from MongoDB.
5. The frontend displays the profile information.
6. The user can update personal details, dietary preferences, allergens, city, delivery address, and default budget.
7. The frontend sends the updated information using `PUT /api/profile`.
8. The API authenticates the request and validates the submitted information.
9. The profile controller updates the user's record in MongoDB.
10. The updated profile is returned to the frontend with a success message.

### Profile API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/profile` | Retrieve authenticated user profile |
| PUT | `/api/profile` | Update authenticated user profile |

Both endpoints require JWT bearer-token authentication.

## 6. Order Safety Flow

The order process uses a preview-and-confirmation approach.

1. The user adds dishes to the cart.
2. The system validates dietary and allergen restrictions.
3. The user requests an order preview.
4. The server creates a time-limited confirmation record.
5. The user must explicitly confirm the order.
6. `place_order` requires a valid, unexpired confirmation ID.
7. Orders above ₹2,000 require additional explicit confirmation.
8. The confirmation is marked as used after successful placement.

An order cannot be placed using only a cart request without a valid confirmation.

## 7. Security

- JWT-based authentication
- Bearer-token authentication for MCP requests
- Password hashing
- Per-user cart and order operations
- Server-side dietary and allergen validation
- Authenticated profile retrieval and updates
- Profile input validation
- Time-limited order confirmations
- Explicit confirmation before order placement
- Environment variables for credentials and configuration

## 8. Evaluation Architecture

The evaluation runner is located in `evals/evaluationRunner.js`.

It creates temporary evaluation sessions and tests the Commerce API.

The 40-intent report measures:

- Authentication
- Restaurant search
- Menu retrieval
- Dietary restrictions
- Allergen restrictions
- Closed restaurant filtering
- Empty-cart order preview rejection

The evaluation is limited to backend Commerce API behavior. It does not directly evaluate natural-language understanding or MCP server tool execution.

## 9. Technology Choices and Trade-offs

### MERN Stack

React provides the frontend, Express and Node.js handle API operations, and MongoDB stores application data.

### MCP

MCP exposes commerce operations through a standard tool interface so MCP-compatible assistants can access them.

### Command-Based Intent Matching

The current web assistant uses command-based intent matching rather than a full LLM-based natural-language understanding pipeline. This keeps the current implementation predictable but limits conversational flexibility.

### Confirmation Storage

Pending MCP confirmations use server-side in-memory state. This is simple for the current deployment but is not durable across server restarts or shared across multiple server instances.

### Payment Integration

The application supports order workflows but does not currently integrate a real payment gateway.

## 10. Deployment

- Frontend: Vercel
- Commerce API: Render
- MCP Server: Render
- Database: MongoDB Atlas

The frontend communicates with the deployed Commerce API and MCP server through environment-configured URLs.

## 11. Current Limitations

- No real payment processing.
- No full LLM-based natural-language understanding pipeline.
- Evaluation report does not directly test MCP tools.
- In-memory pending confirmation state is not persistent across server restarts.
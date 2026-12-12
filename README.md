# ApexSport Frontend

React storefront and admin interface for the ApexSport sports equipment e-commerce platform.

## Tech Stack

- React 19 and Vite 8
- React Router for navigation
- Tailwind CSS 4 and custom CSS
- Axios for API requests
- Lucide React for icons
- ESLint for code quality

## Features

- Product browsing, filtering, and detail pages
- Registration, email OTP verification, login, and password recovery
- Shopping cart, coupons, and checkout
- Cash on delivery and VNPay payment return handling
- Customer profiles, order history, and product reviews
- AI product chat
- Admin dashboard and management of products, categories, orders, coupons, reviews, and account access

## Getting Started

### Prerequisites

- Node.js 22.12+ and npm
- A configured, running [ApexSport Backend](../Nhom7_Backend_1/README.md)

### Install and run

Run these commands from this directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173>.

The development server forwards `/api` requests to `http://localhost:8080` through the proxy in [vite.config.js](vite.config.js). No frontend environment variable is required for this setup. Set the backend's `ALLOWED_ORIGINS` to `http://localhost:5173`, or the actual origin if Vite uses a different port.

## Production Configuration

For a separately hosted backend, create a `.env` file with its public origin before building:

```dotenv
VITE_API_BASE_URL=https://api.example.com
```

Use the backend origin without an `/api` suffix. If the variable is omitted, requests use the frontend origin, which must route `/api` to the backend.

The Vite development proxy only applies to `npm run dev`. For deployment, allow the frontend origin in the backend's `ALLOWED_ORIGINS`, and configure the frontend host to serve `index.html` for client-side routes. Variables prefixed with `VITE_` are included in the browser bundle; use them only for public configuration.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Project Structure

```text
public/          Static assets
src/
  api/           API clients and request helpers
  auth/          Authentication context and hooks
  components/    Shared components and admin screens
  pages/         Storefront and customer pages
  ui/            UI primitives
  utils/         Shared utilities
  App.jsx        Routes and application layouts
  main.jsx       Application entry point
```

## Main Routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/catalog` | Product catalog |
| `/products/:id` | Product details |
| `/cart` | Shopping cart |
| `/checkout` | Checkout (sign-in required) |
| `/orders` | Customer orders (sign-in required) |
| `/profile` | Customer profile (sign-in required) |
| `/chat` | AI product chat |
| `/admin` | Admin dashboard (admin role required) |

Payment and AI features depend on the corresponding backend integration settings.

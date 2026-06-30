# Bharat Bhoomi Solutions

India's 1st Verified Property Ecosystem. This project is a comprehensive real estate platform built with modern web technologies, providing role-based dashboards, property verification, and seamless interactions between users, agents, government officials, surveyors, and administrators.

---

## 1. Introduction & Overview

Bharat Bhoomi Solutions is designed to modernize the Indian real estate market by introducing a trust-based, highly verified property ecosystem. The platform serves multiple stakeholders:
- **Users/Buyers/Sellers:** Can list properties, search for verified real estate, request government services, and communicate with agents.
- **Agents:** Manage leads, handle property inquiries, and track commissions.
- **Surveyors:** Conduct on-site physical verifications of properties and upload field reports.
- **Government Officials:** Process compliance requests, verify legal documents, and approve property zoning/legalities.
- **Team/Admins:** Oversee the entire platform operations, manage users, handle disputes via a case management system, and monitor analytics.

## 2. Software Architecture & Design

The application follows a modern monolithic architecture utilizing the **Next.js App Router (v15)**. It strictly adheres to server-side rendering (SSR) and static site generation (SSG) where applicable, while heavily leaning on client-side React features for highly interactive dashboard applications.

### 2.1 Core Technologies

- **Frontend & Framework:** [Next.js 15](https://nextjs.org/) (React 19, Turbopack)
- **Language:** [TypeScript](https://www.typescriptlang.org/) for strict type safety across the stack.
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with a utility-first approach.
- **UI Architecture:** Custom component library built on top of [Radix UI](https://www.radix-ui.com/) primitives (inspired by shadcn/ui), ensuring full web accessibility (WAI-ARIA compliance).
- **Backend/API:** Next.js API Routes (`/app/api/v1/*`) serving as a RESTful backend.
- **Database & ORM:** [MongoDB](https://www.mongodb.com/) accessed via [Prisma ORM](https://www.prisma.io/).
- **Authentication:** Custom JWT-based authentication with role-based access control (RBAC).
- **Media & Asset Management:** [Cloudinary](https://cloudinary.com/) for scalable image and document storage.

### 2.2 Directory Structure

The repository is organized following the Next.js App Router conventions combined with Domain-Driven Design (DDD) principles for the frontend:

```text
/
├── app/                  # Next.js App Router
│   ├── (public)/         # Public-facing marketing pages (Home, About, etc.)
│   ├── api/v1/           # Backend REST API endpoints
│   ├── auth/             # Authentication flows (Login, Register, Forgot Password)
│   └── dashboard/        # Role-based secure portals (Admin, Agent, Govt, etc.)
├── components/           # Reusable UI components
│   ├── ui/               # Base Radix/Tailwind components (Buttons, Inputs, Dialogs)
│   └── dashboard/        # Dashboard-specific composite components (Shell, Sidebar)
├── lib/                  # Core libraries and utilities
│   ├── auth-context.tsx  # React Context for global authentication state
│   └── utils.ts          # Tailwind merge and clsx utilities
├── src/                  # Application specific logic
│   ├── api/              # Axios instances and API client services
│   ├── hooks/            # Custom React hooks (e.g., useAgent, useAdmin)
│   └── types/            # Global TypeScript definitions
├── prisma/               # Database definitions
│   ├── schema.prisma     # Prisma data model definition
│   └── seed/             # Database seeding scripts for demo environments
└── public/               # Static assets (images, fonts, icons)
```

## 3. Database Architecture (Prisma Schema)

The database schema is highly relational (despite being hosted on MongoDB) and is structured to handle complex real estate operations and CRM capabilities.

### Core Models:
- **`User` & `Profile`:** Handles authentication and personal details. The `role` field dictates system access (`user`, `agent`, `surveyor`, `government`, `admin`, `team`).
- **`Property`:** The central entity representing a real estate listing. Tracks details like price, location, features, and verification status (`pending`, `verified`, `rejected`).
- **`Document`:** Stores URLs (Cloudinary) for property deeds, KYC documents, and survey reports. Links to both `User` and `Property`.
- **`Inquiry` / `AgentLead`:** Represents a user showing interest in a property. These are assigned to agents and tracked through a sales pipeline (New -> Contacted -> Qualified -> Proposal -> Closed).
- **`SurveyTask`:** Tasks assigned to surveyors for physical property verification.
- **`GovtServiceRequest`:** Legal and compliance requests routed to the government dashboard.
- **`Case` & `CaseTransfer`:** A built-in ticketing/dispute resolution system. Cases can be escalated and transferred between different admin tiers.
- **`AuditLog`:** Tracks all critical mutations across the system for security and compliance.

## 4. Frontend Design Patterns

### 4.1 Soft Navigation (SPA Experience)
To provide a fast, desktop-like experience within the dashboards, the application utilizes "Soft Navigation". 
Instead of triggering full page reloads when switching tabs in a dashboard, the application uses `router.replace('?tab=new-tab', { scroll: false })`. This keeps the React component tree mounted, preserving UI state (like sidebar toggle state and form inputs) while dynamically loading the required tab content.

### 4.2 Authentication Flow
1. User submits credentials to `/api/v1/auth/login`.
2. Backend validates against MongoDB (bcrypt hash) and issues a JWT.
3. The frontend stores the JWT in `localStorage`.
4. `axiosInstance` intercepts all outgoing API requests and attaches the `Bearer` token.
5. If the token expires or is invalid, the API returns `401 Unauthorized`. The Axios interceptor catches this and dispatches a custom `auth:logout` window event.
6. `AuthProvider` listens for this event and softly redirects the user to `/auth/login` without a hard browser refresh.

### 4.3 State Management
- **Global State:** React Context (`AuthProvider`) is used for user session data.
- **Server State:** Handled primarily through local component state (`useState`, `useEffect`) combined with custom hooks (`useAgent`, `useAdmin`) that fetch data via Axios.
- **URL State:** `useSearchParams` is used extensively for driving the UI (e.g., active tabs, pagination, active modal IDs), ensuring that URLs are always shareable and bookmarkable.

## 5. Security & Compliance

- **JWT Protection:** All API routes validate JWT signatures before processing requests.
- **Role Guards:** The backend verifies that the user's role has permission to perform the requested action (e.g., only `admin` can approve a property).
- **Password Hashing:** `bcryptjs` is used to hash passwords before storing them in the database.
- **Data Sanitization:** `sanitize-html` is utilized on text inputs (like blog posts or property descriptions) to prevent Cross-Site Scripting (XSS) attacks.
- **Input Validation:** `zod` schemas ensure that both frontend forms and backend API payloads are strictly validated before execution.

## 6. Development & Deployment

### Getting Started

1. **Clone & Install:**
   ```bash
   git clone <repository-url>
   cd property
   npm install
   ```

2. **Environment Variables (`.env`):**
   ```env
   DATABASE_URL="mongodb+srv://<user>:<password>@cluster.mongodb.net/property_db"
   JWT_SECRET="your-super-secret-key"
   CLOUDINARY_CLOUD_NAME="your-cloud-name"
   CLOUDINARY_API_KEY="your-api-key"
   CLOUDINARY_API_SECRET="your-api-secret"
   NEXT_PUBLIC_API_BASE_URL="/api/v1"
   NEXT_PUBLIC_SITE_URL="http://localhost:3000"
   ```

3. **Database Initialization:**
   ```bash
   npx prisma generate
   npx prisma db push
   # Optional: Seed the database with demo accounts and properties
   npm run db:seed
   ```

4. **Run Development Server:**
   ```bash
   npm run dev
   # Server runs on http://localhost:3000
   ```

### Available Scripts
- `npm run dev` - Starts development server with Turbopack for ultra-fast HMR.
- `npm run build` - Builds the application (runs Prisma generate automatically).
- `npm run start` - Starts the production server.
- `npm run lint` - Lints the codebase using ESLint.
- `npm run db:seed` - Seeds the database via `prisma/seed.ts`.
- `npm run db:clear` - Clears all database collections via `prisma/clear.ts`.

---
*Bharat Bhoomi Solutions - Building Trust in Real Estate.*

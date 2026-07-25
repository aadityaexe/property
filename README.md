# Bharat Bhoomi Solutions

India's 1st Verified Property Ecosystem. This project is a comprehensive real estate platform built with modern web technologies, providing role-based dashboards, property verification, and seamless interactions between users, agents, government officials, surveyors, and administrators.

---

## 1. Introduction & Overview

Bharat Bhoomi Solutions is designed to modernize the Indian real estate market by introducing a trust-based, highly verified property ecosystem. The platform serves multiple stakeholders:
- **Users/Buyers/Sellers/Renters:** Can list properties, search for verified real estate, request government services, book tours, and communicate with agents and property owners.
- **Agents:** Manage leads (Inquiries), handle property showings, track commissions, and assign follow-ups.
- **Surveyors:** Conduct on-site physical verifications of properties and upload field reports/documents.
- **Government Officials:** Process compliance requests, verify legal documents, and approve property zoning/legalities.
- **Team/Admins (Hierarchy of Roles):** Oversee the entire platform operations, manage users, handle disputes via a complex case management system, and monitor analytics. Includes roles like Lead Executive, Team Leader, Area Manager, State Head, and Admin.

## 2. Software Architecture & Design

The application follows a modern monolithic architecture utilizing the **Next.js App Router (v15)**. It strictly adheres to server-side rendering (SSR) and static site generation (SSG) where applicable, while heavily leaning on client-side React features for highly interactive dashboard applications.

### 2.1 Core Technologies

- **Frontend & Framework:** [Next.js 15.3.0](https://nextjs.org/) (React 19, Turbopack)
- **Language:** [TypeScript 5.7](https://www.typescriptlang.org/) for strict type safety across the stack.
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with a utility-first approach.
- **UI Architecture:** Custom component library built on top of [Radix UI](https://www.radix-ui.com/) primitives (inspired by shadcn/ui), ensuring full web accessibility (WAI-ARIA compliance).
- **Backend/API:** Next.js Route Handlers (`/app/api/v1/*`) serving as a RESTful backend.
- **Database & ORM:** [MongoDB](https://www.mongodb.com/) accessed via [Prisma ORM 6.19](https://www.prisma.io/).
- **Authentication:** Custom JWT-based authentication with role-based access control (RBAC).
- **Media & Asset Management:** [Cloudinary](https://cloudinary.com/) for scalable image and document storage.
- **Forms & Validation:** `react-hook-form` and `zod` for robust form handling and validation.

### 2.2 Directory Structure Details

The repository is organized following the Next.js App Router conventions combined with Domain-Driven Design (DDD) principles for the frontend:

```text
/
├── app/                  # Next.js App Router
│   ├── (public)/         # Public-facing marketing pages (Home, About, Services, etc.)
│   ├── api/v1/           # Backend REST API endpoints (Auth, Properties, Users, Cases, etc.)
│   ├── auth/             # Authentication flows (Login, Register, Forgot Password)
│   └── dashboard/        # Role-based secure portals
│       ├── admin/        # Super Admin portal
│       ├── agent/        # Real estate agent CRM and dashboard
│       ├── govt/         # Government official portal for compliance
│       ├── surveyor/     # Surveyor portal for physical verifications
│       ├── user/         # Standard user portal (buyers/sellers)
│       └── cases/        # Case Management system for hierarchical issue resolution
├── components/           # Reusable UI components
│   ├── ui/               # Base Radix/Tailwind components (Buttons, Inputs, Dialogs)
│   ├── cases/            # UI components specific to the Case Management system
│   ├── team/             # Team/Admin specific dashboard components
│   └── dashboard/        # Dashboard-specific composite components (Shell, Sidebar, Header)
├── hooks/                # Custom React hooks for data fetching and state management
├── lib/                  # Core libraries and utilities
│   ├── constants/        # Application-wide constants (e.g., admin.ts)
│   ├── services/         # Business domain services (Property, Dashboard, Case Transfer)
│   ├── auth-context.tsx  # React Context for global authentication state
│   └── utils.ts          # Tailwind merge and clsx utilities
├── prisma/               # Database definitions & seeders
│   ├── schema.prisma     # Prisma data model definition (Models, Enums)
│   ├── seed.ts           # Primary database seeder
│   ├── seed-docs.ts      # Document verification seeders
│   └── seed-govt.ts      # Government service request seeders
├── public/               # Static assets (images, logos, fonts, icons)
├── src/                  # Next.js API client helpers & agent hooks
└── types/                # Global TypeScript definitions
```

### 2.3 System Design & Data Flow

The platform relies on a distributed but tightly coupled data flow between the Client (Browser), Next.js Server (BFF/API layer), and the MongoDB Database.

#### A. High-Level System Architecture

```mermaid
graph TD
    Client[Client Browser]
    NextAPI[Next.js API Routes]
    Auth[Custom JWT Auth]
    Cloudinary[Cloudinary CDN]
    DB[(MongoDB via Prisma)]

    Client <-->|REST API JSON| NextAPI
    Client -->|Image/Doc Uploads| Cloudinary
    NextAPI <-->|Validates/Issues Token| Auth
    NextAPI <-->|Prisma ORM Queries| DB
    Cloudinary -->|Returns Secure URLs| NextAPI
```

#### B. Property Verification & Case Flow

The core value proposition of Bharat Bhoomi Solutions is the rigorous property verification flow.

```mermaid
sequenceDiagram
    participant User as User (Seller)
    participant Agent
    participant Surveyor
    participant Govt as Govt Official
    participant CaseSystem as Case System (Admin)

    User->>Agent: Submits Property Details
    Agent->>CaseSystem: Creates a Verification Case
    CaseSystem->>Surveyor: Assigns Physical Survey Task
    Surveyor-->>CaseSystem: Uploads Survey Report & Images
    CaseSystem->>Govt: Requests Legal/Compliance Check
    Govt-->>CaseSystem: Approves/Rejects Documents
    CaseSystem->>CaseSystem: Quality Check (QC & AM Review)
    CaseSystem-->>User: Property Published with Verified Badge
```

#### C. User Journey & Core Modules Flow

```mermaid
flowchart LR
    Start([User Registration]) --> Auth{Role?}
    Auth -->|User| DashboardUser[User Dashboard]
    Auth -->|Agent| DashboardAgent[Agent CRM]
    Auth -->|Surveyor| DashboardSurvey[Survey Tasks]
    Auth -->|Admin| DashboardAdmin[Super Admin Portal]
    Auth -->|Govt| DashboardGovt[Govt Compliance]

    DashboardUser --> AddProp[List Property]
    AddProp --> Verification[Admin Verification System]
    Verification --> DashboardSurvey
    Verification --> DashboardGovt
    Verification --> Approved{Status}
    Approved -->|Verified| PublicList[Public Listings Page]
    Approved -->|Rejected| DashboardUser
    
    PublicList --> Buyer[Buyer Inquiry]
    Buyer --> DashboardAgent
    DashboardAgent --> FollowUp[Follow Up & Closing]
```

## 3. Database Architecture (Prisma Schema)

The database schema is highly relational (despite being hosted on MongoDB) and is structured to handle complex real estate operations, CRM capabilities, and hierarchical case management.

### 3.1 Core Users & Profiles
- **`User`:** The central authentication model. Handles credentials, RBAC (`role`), and status. It has numerous relations to properties, inquiries, cases, and logs.
- **`Profile`:** An extension of the User model containing professional details (license number, brokerage name, address, bank details, avatar).

### 3.2 Real Estate & Listings
- **`Property`:** Represents a real estate listing. Tracks details like price, location, features, beds, baths, area, listing type (sale/rent), and verification status (`pending`, `verified`, `rejected`). Also includes trust scoring and risk level metrics.
- **`PropertyNote`:** Internal notes attached to properties by users or admins.
- **`Document`:** Stores URLs (Cloudinary) for property deeds, KYC documents, and survey reports. Links to both `User` and `Property`.

### 3.3 CRM & Lead Management
- **`Inquiry`:** Represents a user showing interest in a property. Tracks lead status (new, contacted, qualified, etc.) and priority.
- **`AgentLead`:** Direct leads assigned to agents with budget and interest details.
- **`LeadAssignment`:** Links an Inquiry to an Agent, assigned by an Admin, for enterprise CRM tracking.
- **`FollowUp`:** Scheduled follow-ups (call, email, visit) related to inquiries.
- **`ContactRequest`:** General contact or callback requests from the public site.

### 3.4 Services & Operations
- **`CommissionRecord`:** Tracks commissions earned by agents on property sales.
- **`SurveyTask`:** Tasks assigned to surveyors for physical property verification, including due dates, compensation, and rating.
- **`GovtServiceRequest` & `GovtService`:** Legal and compliance requests routed to the government dashboard with specific service types, fees, and statuses.
- **`TourBooking`:** Requests from users to schedule property tours.

### 3.5 Communications & Logs
- **`ChatConversation` & `ChatMessage`:** Internal messaging system between users.
- **`AuditLog`:** Tracks all critical mutations across the CRM and admin system for security and compliance.
- **`UserActivityLog`:** Granular tracking of user actions (logins, property views, errors).
- **`Notification`:** System notifications for users.

### 3.6 Case Transfer Hierarchy (Dispute & Verification System)
A robust system for handling complex verifications and disputes across organizational hierarchies.
- **Roles involved:** Customer, Lead Executive, Team Leader, Verification Executive, Surveyor, Quality Check, Area Manager, State Head, Admin.
- **`Case`:** A ticket representing a property verification, government service, or legal dispute. Follows a complex status workflow from `CREATED` to `PUBLISHED` or `CLOSED`.
- **`CaseTransfer`:** Logs the transfer of a Case from one user/role to another, including remarks and transfer types (escalation, return, approval).
- **`CaseActivityLog`:** Dedicated audit trail for case modifications.

### 3.7 System Configuration & Content
- **`SiteSettings`:** Global configuration (contact info, social links, dynamic stats).
- **`BlogPost`, `Service`, `Testimonial`, `HowItWorksStep`:** CMS models driving the public-facing marketing pages.
- **`AdminTask`:** Internal tasks assigned to admins.
- **`Permission`:** Granular RBAC permissions array for users.
- **`RateLimit`:** IP-based rate limiting for API endpoints.
- **`Transaction` & `PayoutRequest`:** Financial records for fees and surveyor payouts.

## 4. Frontend Design Patterns

### 4.1 Soft Navigation (SPA Experience)
To provide a fast, desktop-like experience within the dashboards, the application utilizes "Soft Navigation". 
Instead of triggering full page reloads when switching tabs in a dashboard, the application uses Next.js Router to softly push or replace URLs (e.g., `?tab=new-tab`). This keeps the React component tree mounted, preserving UI state (like sidebar toggle state and form inputs) while dynamically loading the required tab content.

### 4.2 Authentication Flow
1. User submits credentials to `/api/v1/auth/login`.
2. Backend validates against MongoDB (bcrypt hash) and issues a JWT.
3. The frontend stores the JWT in `localStorage`.
4. `axiosInstance` intercepts all outgoing API requests and attaches the `Bearer` token.
5. If the token expires or is invalid, the API returns `401 Unauthorized`. The Axios interceptor catches this and dispatches a custom `auth:logout` window event.
6. `AuthProvider` listens for this event and softly redirects the user to `/auth/login` without a hard browser refresh.

### 4.3 State Management
- **Global State:** React Context (`AuthProvider`) is used for user session data.
- **Server State:** Handled primarily through local component state (`useState`, `useEffect`) combined with custom hooks (e.g., `useAgent`, `useAdmin`) that fetch data via Axios.
- **URL State:** `useSearchParams` is used extensively for driving the UI (e.g., active tabs, pagination, active modal IDs), ensuring that URLs are always shareable and bookmarkable.

## 5. Security & Compliance

- **JWT Protection:** All API routes validate JWT signatures before processing requests.
- **Role Guards:** The backend verifies that the user's role has permission to perform the requested action (e.g., only `admin` can approve a property, only `surveyor` can complete a survey task).
- **Password Hashing:** `bcryptjs` is used to hash passwords before storing them in the database.
- **Data Sanitization:** `sanitize-html` is utilized on text inputs (like blog posts or property descriptions) to prevent Cross-Site Scripting (XSS) attacks.
- **Input Validation:** `zod` schemas ensure that both frontend forms and backend API payloads are strictly validated before execution.
- **Rate Limiting:** A custom MongoDB-based rate limiter prevents abuse of API endpoints.

## 6. Development & Deployment

### Getting Started

1. **Clone & Install:**
   ```bash
   git clone <repository-url>
   cd property
   npm install
   # or
   pnpm install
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
- `npm run db:seed` - Seeds the database via `prisma/seed-advanced.ts` (or standard seed script).
- `npm run db:clear` - Clears all database collections.

---
*Bharat Bhoomi Solutions - Building Trust in Real Estate.*

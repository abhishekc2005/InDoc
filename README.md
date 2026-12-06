# 📄 InDoc — End-to-End AI-Powered PDF Summarizer SaaS

> **Transform dense, lengthy PDF documents into bite-sized, structured, viral-style summaries with dual-engine AI resilience, interactive card viewers, Stripe subscription tiers, and serverless scalability.**

---

## 📑 Table of Contents

- [📄 InDoc — End-to-End AI-Powered PDF Summarizer SaaS](#-indoc-end-to-end-ai-powered-pdf-summarizer-saas)
  - [📑 Table of Contents](#-table-of-contents)
  - [1. Executive Summary \& Overview](#1-executive-summary--overview)
  - [2. System Architecture \& Data Flow](#2-system-architecture--data-flow)
  - [3. Technology Stack](#3-technology-stack)
    - [Frontend \& Application Framework](#frontend--application-framework)
    - [AI \& Language Models](#ai--language-models)
    - [Data \& Cloud Storage](#data--cloud-storage)
    - [Authentication \& Billing](#authentication--billing)
  - [4. Core Features](#4-core-features)
    - [1. High-Performance PDF Summarization](#1-high-performance-pdf-summarization)
    - [2. Dual-Engine AI Fallback System](#2-dual-engine-ai-fallback-system)
    - [3. Interactive Reading Experience](#3-interactive-reading-experience)
    - [4. Upload Limit Management \& Subscriptions](#4-upload-limit-management--subscriptions)
    - [5. Webhook-Synchronized Subscriptions](#5-webhook-synchronized-subscriptions)
  - [5. AI Pipeline \& Dual-LLM Resilience](#5-ai-pipeline--dual-llm-resilience)
    - [Prompt Engineering (`utils/prompts.ts`)](#prompt-engineering-utilspromptsts)
  - [6. Database Architecture \& Schema](#6-database-architecture--schema)
    - [Tables](#tables)
      - [1. `users`](#1-users)
      - [2. `pdf_summaries`](#2-pdf_summaries)
      - [3. `payments`](#3-payments)
      - [Triggers](#triggers)
  - [7. Authentication \& Security Flow](#7-authentication--security-flow)
  - [8. File Ingestion \& Processing Pipeline](#8-file-ingestion--processing-pipeline)
  - [9. Payments, Subscriptions \& Limits](#9-payments-subscriptions--limits)
    - [Stripe Webhook Handler (`app/api/payments/route.ts`)](#stripe-webhook-handler-appapipaymentsroutets)
  - [10. Project Directory \& Module Tour](#10-project-directory--module-tour)
  - [11. Environment Variables Specification](#11-environment-variables-specification)
  - [12. Step-by-Step Installation \& Local Setup](#12-step-by-step-installation--local-setup)
    - [Prerequisites](#prerequisites)
    - [1. Clone the Repository](#1-clone-the-repository)
    - [2. Install Dependencies](#2-install-dependencies)
    - [3. Provision the Database](#3-provision-the-database)
    - [4. Configure Authentication (Clerk)](#4-configure-authentication-clerk)
    - [5. Configure UploadThing](#5-configure-uploadthing)
    - [6. Set Up Stripe Webhooks (Local Testing)](#6-set-up-stripe-webhooks-local-testing)
    - [7. Run the Development Server](#7-run-the-development-server)
  - [13. API \& Server Actions Reference](#13-api--server-actions-reference)
    - [Server Actions](#server-actions)
    - [REST Endpoints](#rest-endpoints)
  - [14. Production Deployment Guide](#14-production-deployment-guide)
    - [Deploying to Vercel](#deploying-to-vercel)
    - [Production Stripe Webhook Setup](#production-stripe-webhook-setup)
  - [📜 License](#-license)

---

## 1. Executive Summary & Overview

**InDoc** is a full-stack, production-grade Software-as-a-Service (SaaS) web application built to solve information overload. Reading 50+ page PDFs, academic papers, contracts, technical reports, or slides is time-consuming. 

InDoc allows users to:
1. Upload PDF files securely up to **32MB**.
2. Automatically parse and extract text using **LangChain**.
3. Generate high-impact, emoji-annotated, structured summaries using **OpenAI GPT-4o** with an automated zero-downtime failover to **Google Gemini 1.5 Flash**.
4. Browse summaries through an interactive **carousel/card reader** with reading-time metrics, progress tracking, and word counts.
5. Export summaries to standard **Markdown (.md)** or copy snippets with one click.
6. Monetize via **Stripe Billing** with tiered plan limits (Free/Basic vs. Pro Unlimited).

---

## 2. System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Next.js 15 + React 19)"]
        UI[User Browser]
        Landing[Landing & Pricing Page]
        Dash[Dashboard / History]
        UploadUI[Upload Form & Dropzone]
        Viewer[Interactive Summary Viewer]
    end

    subgraph AuthLayer ["Identity & Access (Clerk)"]
        Clerk[Clerk Auth & Session Tokens]
        MW[Clerk Edge Middleware]
    end

    subgraph StorageUpload ["File Processing (UploadThing)"]
        UTApi[UploadThing File Server]
        S3Bucket[Cloud PDF Storage]
    end

    subgraph AIProcessing ["Dual AI Engine"]
        LC[LangChain PDFLoader]
        OpenAI[OpenAI GPT-4o Engine]
        Gemini[Google Gemini 1.5 Flash Fallback]
    end

    subgraph Persistence ["Database (Neon Serverless PostgreSQL)"]
        NeonDB[(PostgreSQL)]
        UsersTbl[users]
        SummariesTbl[pdf_summaries]
        PaymentsTbl[payments]
    end

    subgraph Monetization ["Billing (Stripe)"]
        StripeCheckout[Stripe Checkout]
        StripeWebhook[Stripe Webhooks /api/payments]
    end

    %% Interactions
    UI --> MW --> Landing
    UI --> Clerk
    UI --> UploadUI

    UploadUI -- 1. Upload PDF file --> UTApi
    UTApi --> S3Bucket
    UTApi -- 2. Returns File URL --> UploadUI

    UploadUI -- 3. Server Action: generatePdfSummary --> LC
    LC -- Fetches raw PDF & extracts text --> S3Bucket
    LC -- Extracted Text --> OpenAI
    OpenAI -- Rate Limit 429 --> Gemini
    OpenAI -- Structured Markdown Summary --> UploadUI
    Gemini -- Structured Markdown Summary --> UploadUI

    UploadUI -- 4. Server Action: storePdfSummaryction --> SummariesTbl
    Dash -- Fetch Summaries & Upload Count --> NeonDB
    Viewer -- Fetch Summary By ID --> SummariesTbl

    Landing -- Upgrade Plan --> StripeCheckout
    StripeCheckout -- Webhook Event --> StripeWebhook
    StripeWebhook -- Updates status/price_id --> UsersTbl
    StripeWebhook -- Logs transaction --> PaymentsTbl
```

---

## 3. Technology Stack

### Frontend & Application Framework
- **Framework**: [Next.js 15.3.3](https://nextjs.org/) (App Router, Server Actions, React Server Components)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with PostCSS
- **Component Primitives**: [Radix UI](https://www.radix-ui.com/) (`@radix-ui/react-dialog`, `@radix-ui/react-slot`)
- **Animation**: [Motion / Framer Motion](https://motion.dev/) & [Lenis Smooth Scroll](https://github.com/darkroomengineering/lenis)
- **Notifications**: [Sonner](https://sonner.emilkowal.ski/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Validation**: [Zod](https://zod.dev/)

### AI & Language Models
- **Primary Model**: OpenAI API (`gpt-4o`) via `openai` SDK
- **Secondary Model (Fallback)**: Google GenAI (`gemini-1.5-flash`) via `@google/generative-ai`
- **Document Loading & Chunking**: LangChain Community (`@langchain/community/document_loaders/fs/pdf`) & `@langchain/core`

### Data & Cloud Storage
- **Database**: [Neon](https://neon.tech/) Serverless PostgreSQL (`@neondatabase/serverless`)
- **Object Storage**: [UploadThing](https://uploadthing.com/) for secure direct-to-cloud PDF uploads

### Authentication & Billing
- **Authentication**: [Clerk](https://clerk.com/) (Social logins, Passkeys, Session cookies, Edge middleware)
- **Payment Gateway**: [Stripe](https://stripe.com/) (Checkout sessions, customer portal, webhook sync)

---

## 4. Core Features

### 1. High-Performance PDF Summarization
- Ingests complex PDFs up to 32MB.
- Parses multi-page documents and flattens them into structured textual context using LangChain's `PDFLoader`.
- Applies a carefully tuned system prompt (`utils/prompts.ts`) designed to extract:
  - Document Essence & Overview
  - Document Details (Audience, Type)
  - Key Highlights
  - Why It Matters (Real-world impact)
  - Core Takeaways & Pro Tips
  - Key Glossary / Terms to Know
  - Bottom-line Conclusions

### 2. Dual-Engine AI Fallback System
- Prevents failures caused by API quotas or rate limits (`429 Too Many Requests`).
- Attempts OpenAI `gpt-4o` with exponential backoff and jitter (up to 3 retries).
- If rate limits persist, execution automatically fails over to `gemini-1.5-flash` with dynamic `RetryInfo` delay parsing.

### 3. Interactive Reading Experience
- Rather than a plain wall of text, summaries are parsed section-by-section into a slide/card format (`components/summaries/summary-detail/summary-viewer.tsx`).
- Features:
  - Progress indicator bar.
  - Arrow key navigation & button controls.
  - Reading time calculation based on total word count (~200 wpm).
  - Word count badge.
  - Markdown download button (`.md` export).
  - Direct link back to the original source PDF stored in cloud storage.

### 4. Upload Limit Management & Subscriptions
- Free / Basic tier users are restricted to a defined quota (e.g., 3 uploads).
- Pro subscribers gain unlimited uploads (up to 1,000+ per month).
- Limit status is dynamically enforced on both client and server actions (`lib/user.ts`, `app/api/upload-limit`).
- Seamless upgrade banner redirects users directly to Stripe Checkout.

### 5. Webhook-Synchronized Subscriptions
- Stripe webhooks handle asynchronous transaction lifecycle events (`checkout.session.completed`, `customer.subscription.deleted`).
- Updates user subscription status (`active`, `cancelled`, `inactive`) and associates Stripe Customer ID in the Neon database.

---

## 5. AI Pipeline & Dual-LLM Resilience

The summarization logic resides in [`actions/upload-action.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/actions/upload-action.ts):

```
                   +------------------------+
                   |  Uploaded PDF on Cloud |
                   +-----------+------------+
                               |
                               v
                   +------------------------+
                   |  fetchAndExtractPdfText|
                   |   (LangChain PDFLoader)|
                   +-----------+------------+
                               |
                        Raw Extracted Text
                               |
                               v
                   +------------------------+
                   | generateSummaryFromOpenAi
                   |     (OpenAI GPT-4o)    |
                   +-----------+------------+
                               |
                +--------------+---------------+
                |                              |
         [Success 200]                 [Rate Limit 429]
                |                              |
                v                              v
       Parsed Markdown Summary     +-----------------------+
                |                  | generateSummaryFromGemini
                |                  |   (Gemini 1.5 Flash)  |
                |                  +-----------+-----------+
                |                              |
                +--------------<---------------+
                               |
                               v
                     +-------------------+
                     | storePdfSummary   |
                     | in Neon Database  |
                     +-------------------+
```

### Prompt Engineering (`utils/prompts.ts`)
The system enforces strict markdown formatting where every line item is prefixed with `- ` and a thematic emoji (e.g., 🔴, 📌, 🚀, ⭐, 🪄, 🎯, 🔥, 🧠). This deterministic output guarantees that the client-side parser (`utils/summary-helper.ts`) can split the text into slides and emoji badges reliably.

---

## 6. Database Architecture & Schema

The application uses **Neon Serverless PostgreSQL**. The complete schema is located at [`schema.sql`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/schema.sql).

### Tables

#### 1. `users`
Tracks user accounts, linked Stripe customer IDs, and subscription tiers.
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  full_name VARCHAR(255),
  customer_id VARCHAR(255) UNIQUE,
  price_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'inactive'
);
```

#### 2. `pdf_summaries`
Stores each generated summary linked to a Clerk `user_id`.
```sql
CREATE TABLE pdf_summaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR(255) NOT NULL,
  original_file_url TEXT NOT NULL,
  summary_text TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'completed',
  title TEXT,
  file_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### 3. `payments`
Maintains an audit ledger of all completed checkout sessions.
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  amount INTEGER NOT NULL,
  status VARCHAR(50) NOT NULL,
  stripe_payment_id VARCHAR(50) UNIQUE NOT NULL,
  price_id VARCHAR(255) NOT NULL,
  user_email VARCHAR(255) NOT NULL REFERENCES users(email),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### Triggers
All tables have automated PostgreSQL triggers attached to execute `update_updated_at_column()` whenever a row is modified.

---

## 7. Authentication & Security Flow

1. **Clerk Middleware** (`middleware.ts`):
   - Protects private routes (`/dashboard`, `/upload`, `/summaries/*`).
   - Public landing page (`/`), sign-in (`/sign-in`), and sign-up (`/sign-up`) remain publicly accessible.
   - API endpoints (`/api/payments`) bypass clerk authentication checks to allow Stripe Webhook verification.
2. **File Permissions**:
   - UploadThing middleware in [`app/api/uploadthing/core.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/app/api/uploadthing/core.ts) verifies the Clerk user token before generating pre-signed upload URLs.
3. **Data Isolation**:
   - Database queries filter by `user_id = ${userId}` so users can only view, read, or delete their own summaries.

---

## 8. File Ingestion & Processing Pipeline

1. **Client-Side Validation** (`components/upload/upload-form.tsx`):
   - Uses **Zod** schema to verify MIME type (`application/pdf`) and enforce file size constraint (`<= 20MB` on form, `32MB` on server).
2. **Direct-to-Cloud Upload**:
   - The client invokes `useUploadThing('pdfUploader')`.
   - The file streams directly from the user's browser to UploadThing storage.
3. **Text Extraction**:
   - Server Action receives file URL (`ufsUrl`).
   - Downloads the binary stream into an `ArrayBuffer` and feeds it into `@langchain/community/document_loaders/fs/pdf`.
   - Concurrently maps page content into a consolidated text payload.
4. **Summary Generation & Insertion**:
   - Text is summarized by the AI layer.
   - Inserted into `pdf_summaries` table.
   - Next.js cache is purged via `revalidatePath('/dashboard')` and `revalidatePath('/summaries/[id]')`.
   - Client is redirected to `/summaries/[id]`.

---

## 9. Payments, Subscriptions & Limits

Pricing configurations live in [`utils/constants.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/utils/constants.ts):

| Tier | Price | Monthly Upload Limit | Key Features |
| :--- | :--- | :--- | :--- |
| **Basic (Free / Starter)** | $9/mo | 5 summaries (default cap: 3-5) | Standard processing, email support |
| **Pro** | $17/mo | Unlimited (up to 1,000) | Priority processing, 24/7 support, Markdown export |

### Stripe Webhook Handler (`app/api/payments/route.ts`)
- Verifies incoming payload with `stripe.webhooks.constructEvent(payload, sig, endpointSecret)`.
- **`checkout.session.completed`**:
  - Extracts customer email and purchased `price_id`.
  - Upserts record into `users` table setting `status = 'active'`.
  - Inserts transaction details into `payments` table.
- **`customer.subscription.deleted`**:
  - Updates matching customer record in `users` table to `status = 'cancelled'`.

---

## 10. Project Directory & Module Tour

```
InDoc/
├── actions/                         # Next.js Server Actions
│   ├── summary-actions.ts          # Deletion of user summaries
│   └── upload-action.ts            # PDF summarization & DB persistence
├── app/                            # Next.js App Router root
│   ├── (logged-in)/                # Authenticated Route Group
│   │   ├── dashboard/              # User summary dashboard & limit warnings
│   │   ├── layout.tsx              # Authenticated layout wrapper
│   │   ├── summaries/[id]/         # Dedicated summary viewer page
│   │   └── upload/                 # PDF drag-and-drop upload screen
│   ├── api/                        # REST & Webhook endpoints
│   │   ├── payments/route.ts       # Stripe webhook handler
│   │   ├── summaries/              # Summaries API endpoints
│   │   ├── upload-limit/route.ts   # Current user quota checker
│   │   └── uploadthing/            # UploadThing route handler & core router
│   ├── sign-in/                    # Clerk Sign-in page
│   ├── sign-up/                    # Clerk Sign-up page
│   ├── globals.css                 # Global CSS & Tailwind imports
│   ├── layout.tsx                  # Root HTML layout with providers (Clerk, Sonner)
│   └── page.tsx                    # Public marketing homepage
├── components/                     # UI & Presentation components
│   ├── common/                     # Reusable UI (gradients, motion wrappers)
│   ├── home/                       # Landing page sections (Hero, Demo, Pricing, CTA)
│   ├── summaries/                  # Summary listing & card components
│   │   ├── summary-detail/         # Interactive summary reader, viewer, progress bar
│   │   └── your-summaries/         # Dashboard summary cards & empty states
│   ├── ui/                         # Base Shadcn/Radix UI widgets (Button, Dialog, etc.)
│   └── upload/                     # Upload form inputs, limits counter
├── lib/                            # Business logic & external service clients
│   ├── db.ts                       # Neon PostgreSQL connection pool
│   ├── gemini-ai.ts                # Google Gemini 1.5 Flash client & retries
│   ├── langchain.ts                # LangChain PDF text extraction loader
│   ├── openai.ts                   # OpenAI GPT-4o client with jittered backoff
│   ├── payments.ts                 # Stripe checkout session handlers
│   ├── summaries.ts                # Summary database query methods
│   ├── user.ts                     # User plan lookup & quota calculations
│   └── utils.ts                    # CSS class merge utility (cn)
├── utils/                          # Constants, formatting helpers & prompts
│   ├── constants.ts                # Pricing tiers, animation variants, demo data
│   ├── format-utils.ts             # Filename clean-up utilities
│   ├── prompts.ts                  # Master AI System Prompt for summarization
│   ├── summary-helper.ts           # Markdown-to-slides parser and emoji extractor
│   └── uploadthing.ts              # UploadThing React hooks
├── middleware.ts                   # Clerk route protection middleware
├── schema.sql                      # PostgreSQL schema & triggers
├── package.json                    # Project metadata & npm dependencies
└── tsconfig.json                   # TypeScript compiler configuration
```

---

## 11. Environment Variables Specification

Create a `.env.local` file in the root of the project with the following keys:

```env
# ----------------------------------------
# Application Base URL
# ----------------------------------------
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ----------------------------------------
# Clerk Authentication
# ----------------------------------------
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# ----------------------------------------
# Neon Serverless PostgreSQL Database
# ----------------------------------------
DATABASE_URL=postgresql://[user]:[password]@[neon-hostname]/[database]?sslmode=require

# ----------------------------------------
# UploadThing (File Storage)
# ----------------------------------------
UPLOADTHING_SECRET=sk_live_... (or UPLOADTHING_TOKEN)
UPLOADTHING_APP_ID=...

# ----------------------------------------
# AI Providers
# ----------------------------------------
OPENAI_API_KEY=sk-proj-...
GEMINI_API_KEY=AIzaSy...

# ----------------------------------------
# Stripe Billing
# ----------------------------------------
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## 12. Step-by-Step Installation & Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v18.18 or higher (v20+ recommended)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)
- A free [Neon](https://neon.tech/) database account
- A free [Clerk](https://clerk.com/) account
- Accounts for [OpenAI](https://platform.openai.com/), [Google AI Studio](https://aistudio.google.com/), [UploadThing](https://uploadthing.com/), and [Stripe](https://stripe.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/abhishekc2005/InDoc.git
git clone https://github.com/abhishekc2005/InDoc.git
cd InDoc
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Provision the Database
1. Go to your [Neon Console](https://console.neon.tech/) and create a new project.
2. Open the **SQL Editor** tab in the Neon dashboard.
3. Paste the contents of [`schema.sql`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/schema.sql) and execute the query to generate the `users`, `pdf_summaries`, and `payments` tables with their respective triggers.
4. Copy the connection string to `DATABASE_URL` in your `.env.local`.

### 4. Configure Authentication (Clerk)
1. In the [Clerk Dashboard](https://dashboard.clerk.com/), create an application.
2. Enable Email/Password, Google, and/or GitHub authentication.
3. Copy API keys to your `.env.local`.

### 5. Configure UploadThing
1. Create an app on [UploadThing](https://uploadthing.com/dashboard).
2. Grab the API token and add it to `.env.local`.

### 6. Set Up Stripe Webhooks (Local Testing)
Use the Stripe CLI to listen to local webhooks:
```bash
stripe login
stripe listen --forward-to localhost:3000/api/payments
```
Copy the webhook signing secret output (`whsec_...`) to `STRIPE_WEBHOOK_SECRET`.

### 7. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 13. API & Server Actions Reference

### Server Actions
- **`generatePdfSummary(resp: UploadThingResponse[])`**  
  *Path*: [`actions/upload-action.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/actions/upload-action.ts)  
  *Behavior*: Takes UploadThing file upload metadata, extracts text with LangChain, runs OpenAI / Gemini summarization, and returns the formatted summary payload.
- **`storePdfSummaryction({ fileUrl, summary, title, fileName })`**  
  *Path*: [`actions/upload-action.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/actions/upload-action.ts)  
  *Behavior*: Validates active Clerk session and inserts the new summary into the database.
- **`deleteSummaryAction(summaryId: string)`**  
  *Path*: [`actions/summary-actions.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/actions/summary-actions.ts)  
  *Behavior*: Removes the summary matching `summaryId` for the currently authenticated user.

### REST Endpoints
- **`POST /api/payments`**  
  *Path*: [`app/api/payments/route.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/app/api/payments/route.ts)  
  *Behavior*: Receives Stripe webhook payloads, checks signature, and updates user subscription state.
- **`GET /api/upload-limit`**  
  *Path*: [`app/api/upload-limit/route.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/app/api/upload-limit/route.ts)  
  *Behavior*: Returns `{ hasReachedLimit, uploadLimit, uploadCount }` for the logged-in user.
- **`POST /api/uploadthing`**  
  *Path*: [`app/api/uploadthing/route.ts`](file:///c:/Users/HES/Desktop/InDoc%20folder/InDoc/app/api/uploadthing/route.ts)  
  *Behavior*: Internal UploadThing webhook and file upload routing.

---

## 14. Production Deployment Guide

### Deploying to Vercel
1. Push your repository to GitHub or GitLab.
2. Import the project into [Vercel](https://vercel.com/new).
3. Set the **Root Directory** to `InDoc` (if your repo is structured with a root subfolder).
4. Fill in all Environment Variables in the Vercel project settings.
5. Deploy!

### Production Stripe Webhook Setup
1. In the [Stripe Dashboard](https://dashboard.stripe.com/webhooks), add an endpoint:
   ```
   https://your-domain.vercel.app/api/payments
   ```
2. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.deleted`
3. Copy the production signing secret into Vercel's `STRIPE_WEBHOOK_SECRET` variable.

---

## 📜 License

This project is licensed under the MIT License.

# Card Sensei - AI-Powered Trading Card Management Platform

## Overview

Card Sensei is a comprehensive trading card collection management platform that leverages AI-powered image recognition to automatically identify, catalog, and value trading cards. The platform supports multiple card types (sports cards, Pokemon, Magic: The Gathering, Yu-Gi-Oh, etc.) and provides portfolio analytics, collection tracking, and bulk import capabilities.

**Key Differentiator:** Multi-card detection that automatically detects and scans 8-12 cards from a single photo (vs. competitors requiring one photo per card), enabling 10x faster collection documentation.

**Latest Features (Jan 2026):**
- **Pokemon TCG API Pricing**: Real TCGPlayer market prices for Pokemon cards via pokemontcg.io
- **Manual Crop Mode**: Draw rectangles to manually select cards from photos - gives users precise control over card detection
- **Back-of-Card Support**: Upload back images for each card to improve AI identification accuracy
- **HEIC Support**: iPhone photos work seamlessly via automatic HEIC to JPEG conversion
- **Three Scanning Modes**: Auto-Detect Multiple (AI finds cards), Manual Crop (user draws rectangles), One Card Per Photo
- **CSV Bulk Import**: Add hundreds of cards at once via CSV file upload
- **Enhanced Analytics**: Real-time portfolio calculations from actual card data

## Pricing Strategy

| Card Type | Current Source | Phase 2 |
|-----------|----------------|---------|
| Pokemon | TCGPlayer market prices via pokemontcg.io API | - |
| Sports Cards | AI estimation (Gemini) | eBay sold listings API |
| Magic/Yu-Gi-Oh | AI estimation | TBD |

**Pokemon Pricing Endpoints:**
- `GET /api/pricing/pokemon?name=Charizard&setNumber=4/102` - Query prices
- `POST /api/cards/:id/fetch-price` - Update a card with market price

## Bulk Scan Workflow

The bulk scan feature at `/bulk-scan` supports three modes:
1. **Auto-Detect Multiple (multi)** - AI automatically finds all cards in photo
2. **Manual Crop (manual)** - User draws rectangles to select cards, then optionally adds back images
3. **One Card Per Photo (single)** - Traditional single card mode

**Manual Crop Workflow:**
1. User uploads photos
2. ImageCropper component lets users draw rectangles on each photo
3. Cropped regions are extracted as individual card fronts
4. BackImageUploader lets users optionally add back images for each card
5. Cards are scanned using front-only or front+back AI analysis

## Key Components

- `client/src/components/ImageCropper.tsx` - Draw rectangles to select cards from photos
- `client/src/components/BackImageUploader.tsx` - Upload back images for each detected card
- `server/cardDetection.ts` - Image processing for auto-detection and manual crop regions
- `server/bulkScanWorker.ts` - Background worker that processes scan jobs with dual-image support

The application aims to build user trust through clarity and precision, particularly in AI scanning accuracy, pricing data reliability, and collection valuations. It draws design inspiration from Notion (data organization), Robinhood/Coinbase (pricing displays and analytics), and Discogs (collection management).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and data fetching
- Tailwind CSS for utility-first styling with a custom design system

**UI Component Library:**
- Radix UI primitives for accessible, unstyled components
- shadcn/ui component system ("new-york" style variant)
- Custom theme system supporting light/dark modes with CSS variables
- Recharts for data visualization (charts, graphs, analytics)

**Design System:**
- Typography: Inter font family with defined hierarchy (4xl for heroes, 2xl for sections, lg for cards)
- Spacing: Tailwind units based on 2, 4, 8, 12, 16 scale
- Color system: HSL-based with theme variables for dynamic theming
- Component patterns: Cards, badges, dialogs, sheets for consistent UI

**State Management Approach:**
- Server state: TanStack Query with custom query client configuration
- Local UI state: React hooks (useState, useEffect)
- Form state: React Hook Form with Zod validation
- Theme state: localStorage with document class toggle

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript for API routes and middleware
- HTTP server created via Node's native `http` module
- Custom middleware for request logging and JSON response capture
- Multer for multipart/form-data file upload handling

**API Design:**
- RESTful endpoints under `/api` namespace
- File upload endpoint: `POST /api/scan` (accepts front and back card images)
- CRUD operations for cards and user management
- Response format: JSON with consistent error handling

**Development Setup:**
- Vite middleware integration for HMR in development
- Custom logger with formatted timestamps
- Environment-based configuration (NODE_ENV detection)
- Build process: Client (Vite) + Server (esbuild) bundling

### Data Storage Solutions

**Database:**
- PostgreSQL via Neon Database (serverless PostgreSQL)
- Connection pooling using `@neondatabase/serverless` with WebSocket support
- Drizzle ORM for type-safe database operations

**Schema Design:**
- `users` table: User authentication (id, username, password)
- `cards` table: Comprehensive card metadata including:
  - Basic identification (name, sport, year, player, team)
  - Categorization (category, subcategory, rarity, brand, manufacturer)
  - Set information (set name, set number, card number)
  - Variants (parallel, variant, serial number, special features array)
  - Condition tracking (condition, grade)
  - Valuation (estimated value, market price, price source, price updated timestamp)
  - Images (front and back URLs stored as text)
  - Timestamps (scanned_at for sorting and tracking)

**Data Access Pattern:**
- Repository pattern implementation via `DatabaseStorage` class
- Async/await for all database operations
- Drizzle query builder for type-safe SQL generation
- Prepared statements via Drizzle's schema inference

### Authentication and Authorization

**Current Implementation:**
- Replit Auth integration via OpenID Connect
- Session-based authentication with PostgreSQL session store
- User data: email, firstName, lastName, profileImageUrl, subscriptionTier, cardCount
- Cards linked to users via userId foreign key

**Subscription System:**
- Three tiers: Free (100 cards), Hobbyist ($9/mo, 1,000 cards), Pro ($29/mo, unlimited)
- Pricing page at `/pricing` with tier comparison and features
- **TODO**: Stripe integration for payment processing (user will add API keys later)
- Stripe infrastructure prepared in code, ready for STRIPE_SECRET_KEY secret

**Protected Routes:**
- Auth middleware (`isAuthenticated`) protects API endpoints
- User menu with login/logout and subscription management

### External Dependencies

**AI Integration - Google Gemini:**
- Service: Google Generative AI (Gemini) for card image analysis
- Purpose: Extract comprehensive card metadata from front/back images
- Integration: Custom wrapper in `server/gemini.ts`
- Configuration: API key and base URL via environment variables
- Input: Base64-encoded images with MIME types
- Output: Structured JSON with 20+ card attributes (name, player, year, set, rarity, condition, estimated value, etc.)
- Analysis approach: Dual-image analysis (front + back) for maximum accuracy

**Database Service - Neon:**
- Serverless PostgreSQL database
- WebSocket-based connection pooling
- Environment variable: `DATABASE_URL`
- Migration management via Drizzle Kit

**Development Tools:**
- Replit integration: Vite plugins for cartographer, dev banner, runtime error overlay
- Google Fonts CDN: Inter, DM Sans, Fira Code, Geist Mono font families
- TypeScript compilation checking (no emit, bundler resolution)

**Third-Party Libraries:**
- Form validation: React Hook Form + @hookform/resolvers (Zod schemas)
- Date utilities: date-fns for timestamp formatting
- Icons: Lucide React for consistent iconography
- Image handling: Multer for server-side file processing
- Utility functions: clsx, tailwind-merge for className management

**Asset Management:**
- Static assets served from `/attached_assets` directory
- Image aliases via Vite: `@assets` for generated images
- Mock card images for development and examples
- Favicon and metadata for PWA-like experience
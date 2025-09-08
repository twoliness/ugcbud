# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UGCBuddie is a UGC Video Generator SaaS platform that democratizes authentic User-Generated Content video creation through AI automation. The project aims to generate professional testimonial videos at 95% lower cost than traditional methods using AI services like Kie.ai Veo3 and ElevenLabs.

**Core Value Proposition**: Upload product image + select prompt template → Get authentic testimonial video in under 5 minutes.

**Target Markets**: Fitness & Gyms (Phase 1), E-commerce & Product Reviews (Phase 2), Restaurants & Food (Phase 3).

## Technical Stack

- **Framework**: Next.js 15.5.2 with React 19.1.0
- **Styling**: Tailwind CSS v4 with PostCSS, shadcn/ui components (New York style)
- **Development**: Turbopack for faster builds and development
- **Fonts**: Geist Sans and Geist Mono fonts
- **Linting**: ESLint with Next.js core-web-vitals config
- **UI Components**: Radix UI primitives with shadcn/ui styling
- **Database & Storage**: Supabase for PostgreSQL, storage (images/videos), and authentication
- **AI Integration**: Kie.ai Veo3 API for video generation

## Common Commands

### Development
```bash
npm run dev          # Start development server with Turbopack
```

### Building & Production
```bash
npm run build        # Build for production with Turbopack
npm start           # Start production server
```

### Code Quality
```bash
npm run lint        # Run ESLint
```

### Supabase Local Development
```bash
npx supabase start              # Start local Supabase development stack
npx supabase stop               # Stop local Supabase stack
npx supabase status             # Check status of local services
npx supabase db reset           # Reset local database and run migrations
npx supabase gen types          # Generate TypeScript types from database schema
```

## Project Structure

```
src/
├── app/                     # Next.js App Router with file-based routing
│   ├── api/                # API routes for backend functionality
│   │   ├── generate-ugc/   # Main UGC video generation endpoint
│   │   ├── test-storage/   # Storage testing utilities
│   │   └── upload-image/   # Image upload handling
│   ├── create-video/       # Multi-step video creation flow
│   │   ├── upload-photo/   # Step 1: Photo upload
│   │   ├── add-script/     # Step 2: Script/content creation
│   │   └── generate/       # Step 3: Video generation
│   ├── dashboard/          # User dashboard and video management
│   ├── settings/           # Application settings
│   ├── layout.js          # Root layout with Geist fonts and providers
│   ├── page.js            # Landing page with UGC generator
│   └── globals.css        # Global styles with Tailwind v4
├── components/             # Reusable React components
│   ├── ui/                # shadcn/ui component library
│   ├── ugc-generator.jsx  # Main UGC creation component (3-step flow)
│   ├── app-layout.jsx     # Application shell layout
│   ├── dashboard-*.jsx    # Dashboard-specific components
│   ├── video-*.jsx        # Video-related components
│   └── *-layout.jsx       # Page layout components
├── hooks/                 # Custom React hooks
├── lib/                   # Utility functions and configurations
│   ├── prompt-templates.js # AI prompt templates by content type
│   └── utils.js           # General utility functions
supabase/                  # Supabase configuration and migrations
├── config.toml           # Local development configuration
├── migrations/           # Database schema migrations
└── storage/              # Local storage buckets (images, videos)
```

## Architecture Notes

### Core Application Flow
The app follows a 3-step UGC video generation workflow:
1. **Photo Upload** (`src/components/ugc-generator.jsx`): Users upload headshot photos for AI avatar creation
2. **Content Creation**: Users select content type templates and customize scripts via `src/lib/prompt-templates.js`
3. **Video Generation**: Integration with Kie.ai Veo3 API (`src/app/api/generate-ugc/route.js`) for professional video creation

### API Integration Architecture
- **Kie.ai Veo3 API** (`src/app/api/generate-ugc/route.js`): Handles image-to-video generation with polling for completion
- **Cost Structure**: Fast mode ($0.95/video, 80 credits) vs Quality mode ($4.15/video, 400 credits)
- **Image Processing**: Base64 images uploaded to Supabase storage, then referenced by URL for Kie.ai API
- **Video Storage**: Generated videos downloaded from Kie.ai and stored persistently in Supabase

### Component Architecture
- **shadcn/ui Integration**: Uses New York style with Radix UI primitives (`components.json`)
- **Layout System**: Nested layouts for different app sections (dashboard, settings, video creation)
- **State Management**: React hooks with local state (no global state management yet)
- **UI Providers**: SidebarProvider and Toaster integrated in root layout

### Supabase Integration
- **Storage Buckets**: Separate buckets for images and videos with specific MIME type restrictions
- **Local Development**: Full local stack via `supabase/config.toml` with custom storage bucket configs
- **Authentication**: Configured for local development with JWT tokens and email signup

### Configuration Files
- `jsconfig.json`: Path alias `@/*` → `./src/*`
- `eslint.config.mjs`: Flat config with Next.js core-web-vitals rules
- `next.config.mjs`: Minimal Next.js configuration with Turbopack
- `postcss.config.mjs`: Tailwind v4 PostCSS plugin setup
- `components.json`: shadcn/ui configuration (New York style, Lucide icons)

## Planned Architecture (Based on PRD)

### Backend Infrastructure (Future)
- Workflow Engine: n8n (self-hosted or cloud)
- Database: PostgreSQL (user accounts, video history, analytics)
- File Storage: AWS S3 or Google Cloud Storage
- Queue System: Redis for high-volume request handling
- API Gateway: Express.js/FastAPI for request handling
- Authentication: JWT tokens with refresh mechanism

### AI Service Integrations (Future)
- Kie.ai Veo3: Direct image-to-video generation (no character processing needed)
- Kie.ai Veo3: Video generation (Fast: $0.40, Quality: $2.00 per 8s clip)
- ElevenLabs: Voice synthesis and audio generation
- Claude/GPT-4: Script generation and prompt optimization

### Frontend Enhancements (Future)
- State Management: Zustand for client state
- Real-time Updates: WebSocket for generation progress
- Payment: Stripe integration with webhook handling
- Analytics: PostHog for user behavior tracking

## Development Workflow

The project follows a 3-phase development approach:
1. **Phase 1**: MVP focused on fitness industry
2. **Phase 2**: Scale to e-commerce vertical
3. **Phase 3**: Multi-industry expansion

### Current Status (January 2025)
- **Implemented**: Core 3-step UGC video generation workflow with Kie.ai Veo3 integration
- **Implemented**: Supabase storage for image/video assets with local development stack
- **Implemented**: shadcn/ui component system with professional design
- **Implemented**: Multi-step video creation flow with progress tracking
- **In Progress**: Dashboard and video management features
- **Planned**: User authentication, payment integration, analytics

## Development Guidelines

### Adding New Components
- Use shadcn/ui components from the existing `/src/components/ui/` library
- Follow the New York style guidelines defined in `components.json`
- Import icons from `lucide-react` (already configured)
- Use the `@/*` path alias for imports

### API Development
- API routes go in `/src/app/api/*/route.js`
- Use Supabase client for database/storage operations
- Handle async operations with proper error boundaries
- Follow the polling pattern used in `generate-ugc/route.js` for long-running processes

### Working with Supabase
- Start local development stack with `npx supabase start`
- Use environment variables for production Supabase connections
- Storage buckets are pre-configured for images (10MiB) and videos (50MiB)
- Generate TypeScript types after schema changes with `npx supabase gen types`

### Component Patterns
- Use `'use client'` directive for client components with state
- Implement multi-step forms following the pattern in `ugc-generator.jsx`
- Use React hooks for local state management
- Integrate Sonner toast notifications for user feedback
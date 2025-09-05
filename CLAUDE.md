# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UGCBuddie is a UGC Video Generator SaaS platform that democratizes authentic User-Generated Content video creation through AI automation. The project aims to generate professional testimonial videos at 95% lower cost than traditional methods using AI services like Kie.ai Veo3 and ElevenLabs.

**Core Value Proposition**: Upload product image + select prompt template → Get authentic testimonial video in under 5 minutes.

**Target Markets**: Fitness & Gyms (Phase 1), E-commerce & Product Reviews (Phase 2), Restaurants & Food (Phase 3).

## Technical Stack

- **Framework**: Next.js 15.5.2 with React 19.1.0
- **Styling**: Tailwind CSS v4 with PostCSS
- **Development**: Turbopack for faster builds and development
- **Fonts**: Geist Sans and Geist Mono fonts
- **Linting**: ESLint with Next.js core-web-vitals config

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

## Project Structure

```
src/
├── app/             # Next.js App Router structure
│   ├── layout.js    # Root layout with Geist fonts
│   ├── page.js      # Home page component
│   ├── globals.css  # Global styles with Tailwind and CSS variables
│   └── favicon.ico  # Site favicon
```

## Architecture Notes

### App Router Structure
- Uses Next.js App Router with file-based routing
- Root layout (`src/app/layout.js`) sets up Geist fonts and global styling
- CSS variables defined for theme colors (supports dark mode)

### Styling System
- Tailwind CSS v4 with custom PostCSS configuration
- CSS custom properties for theming: `--background`, `--foreground`
- Dark mode support via `prefers-color-scheme`
- Font variables: `--font-geist-sans`, `--font-geist-mono`

### Configuration Files
- `jsconfig.json`: Path alias `@/*` → `./src/*`
- `eslint.config.mjs`: Flat config with Next.js core-web-vitals rules
- `next.config.mjs`: Minimal Next.js configuration
- `postcss.config.mjs`: Tailwind PostCSS plugin setup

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

### Current Status
- Fresh Next.js project with basic setup
- Ready for AI integration and UGC video generation features
- Optimized for development with Turbopack
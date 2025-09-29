# gogobeans - Game Link Archive

## Overview

gogobeans is a game link archive web application that allows users to discover and play curated game websites. The platform serves as a community-driven collection where users can browse gaming sites and submit their own favorites through an external Google Form. The application focuses on simplicity with a gaming-focused visual identity, featuring a clean interface that showcases games prominently without complex search or categorization features.

## Recent Changes

### Emubeans EmulatorJS Integration (September 2025)
- **Functional In-Browser Emulation**: Integrated EmulatorJS CDN to enable actual retro gaming in the browser (modal/fullscreen interface)
- **ROM Library Integration**: Connected to ccported.github.io ROM library with backend proxy endpoint for local ROM serving
- **Universal Console Support**: Dynamically parses ccported URLs to extract correct core parameter, supporting GameBoy, GBA, N64, DOS, Atari, and all other EmulatorJS platforms
- **Smart Core Detection**: Uses authoritative core from ccported URLs instead of manual console-to-core mapping for reliability
- **Production-Ready Features**: Loading states, fullscreen toggle, proper cleanup, accessibility support, and error handling
- **Backend ROM Proxy**: `/api/roms/:console/:filename` endpoint downloads ROMs from ccported with caching headers for performance
- **ROM Upload Functionality**: Created `/emulator-upload` page allowing users to upload their own ROM files for local browser-based gameplay
  - Supports 20+ console types (NES, SNES, Game Boy, GBA, N64, Genesis, PlayStation, etc.)
  - All processing happens locally - ROM files never leave the user's device
  - Proper memory management with blob URL cleanup to prevent memory leaks
  - Intuitive drag-and-drop interface with file type validation
  - Direct navigation from Emubeans page with prominent call-to-action button
  - Helpful notices guiding users to legal homebrew ROM sources (Homebrew Hub, itch.io)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with a custom design system featuring gaming-focused colors (vibrant purple primary, warm orange accent)
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Typography**: Inter font family for clean, gaming-friendly text display

### Backend Architecture  
- **Runtime**: Node.js with Express.js server
- **API Design**: RESTful API with routes for game CRUD operations (/api/games)
- **Request Handling**: Express middleware for JSON parsing, logging, and error handling
- **Development**: Hot module replacement via Vite integration for seamless development experience

### Data Storage
- **Database**: PostgreSQL using Neon serverless database
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Connection**: Connection pooling via @neondatabase/serverless with WebSocket support
- **Schema**: Simple games table with fields for id, title, url, description, and thumbnail
- **Validation**: Zod schemas for runtime type checking and API request validation

### External Dependencies
- **Database Service**: Neon PostgreSQL serverless database
- **Image Assets**: Local asset storage with Vite alias resolution (@assets)
- **Google Forms**: External form integration for game submissions (placeholder URL currently used)
- **Font Services**: Google Fonts for Inter and JetBrains Mono typography
- **EmulatorJS**: CDN-hosted retro game emulator (https://cdn.emulatorjs.org) supporting 20+ platforms
- **ROM Library**: ccported.github.io for classic game ROM files served via backend proxy
- **Development Tools**: Replit environment integration with runtime error overlay and cartographer plugin

### Key Design Decisions
- **Content-First Approach**: Clean, minimal interface that prioritizes game visibility over complex navigation
- **External Submission Flow**: Uses Google Forms for submissions to reduce backend complexity
- **Type Safety**: Full TypeScript implementation with Drizzle-Zod integration for end-to-end type safety
- **Responsive Design**: Mobile-first approach with responsive grid layouts (1-4 columns based on screen size)
- **Gaming Aesthetic**: Design system inspired by modern gaming platforms like Steam and Discord
- **Performance**: Static asset optimization and query caching for fast load times
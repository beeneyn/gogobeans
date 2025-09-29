# gogobeans - Game Link Archive

## Overview

gogobeans is a game link archive web application that allows users to discover and play curated game websites. The platform serves as a community-driven collection where users can browse gaming sites and submit their own favorites through an external Google Form. The application focuses on simplicity with a gaming-focused visual identity, featuring a clean interface that showcases games prominently without complex search or categorization features.

## Recent Changes

### Emubeans Retro Gaming Addition (September 2025)
- **New Main Attraction**: Added "Emubeans" as third main attraction on homepage - a retro gaming emulator website
- **Dedicated Gaming Page**: Created `/emubeans` route featuring collection of 6 classic arcade games (Pac-Man, Tetris, Space Invaders, Asteroids, Frogger, Centipede)
- **Responsive Design**: Updated main attractions to 3-column grid layout (lg:grid-cols-3) to accommodate new Emubeans card
- **Retro Gaming Experience**: Game cards feature Lucide icons, ratings, descriptions, and placeholder "Play Now" functionality (ready for future emulator integration)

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
- **Development Tools**: Replit environment integration with runtime error overlay and cartographer plugin

### Key Design Decisions
- **Content-First Approach**: Clean, minimal interface that prioritizes game visibility over complex navigation
- **External Submission Flow**: Uses Google Forms for submissions to reduce backend complexity
- **Type Safety**: Full TypeScript implementation with Drizzle-Zod integration for end-to-end type safety
- **Responsive Design**: Mobile-first approach with responsive grid layouts (1-4 columns based on screen size)
- **Gaming Aesthetic**: Design system inspired by modern gaming platforms like Steam and Discord
- **Performance**: Static asset optimization and query caching for fast load times
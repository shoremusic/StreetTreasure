# StreetFinds Application

## Overview

StreetFinds is a location-based hard rubbish discovery platform that helps users find and share items available for collection in their neighborhoods. The application uses a full-stack architecture with React frontend, Express backend, PostgreSQL database, and MapBox integration to provide an interactive map-based experience for discovering local finds.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with custom styling via Tailwind CSS and shadcn/ui
- **State Management**: TanStack Query (React Query) for server state and React Context for authentication
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Styling**: Tailwind CSS with custom CSS variables for theming support

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Authentication**: Passport.js with local strategy using session-based authentication
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **API Design**: RESTful endpoints with proper error handling and request logging middleware
- **Security**: Password hashing using Node.js crypto (scrypt) with salt generation

### Data Storage
- **Primary Database**: PostgreSQL with connection pooling via node-postgres
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema Design**: Normalized relational structure with tables for users, posts, items, images, comments, and kudos
- **Migration Strategy**: Drizzle Kit for database migrations and schema synchronization

### Authentication & Authorization
- **Strategy**: Session-based authentication using Passport.js local strategy
- **Password Security**: Scrypt-based password hashing with random salt generation
- **Session Storage**: PostgreSQL-backed session store for scalability
- **Route Protection**: Client-side protected routes with authentication checks

### Location Services
- **Maps Integration**: MapBox GL JS with custom styling and interactive controls
- **Geolocation**: Browser geolocation API with fallback to Melbourne coordinates
- **Location Search**: MapBox Geocoding API for address-to-coordinates conversion
- **Spatial Queries**: Database queries for nearby posts based on latitude/longitude coordinates

### Image Handling
- **Storage Strategy**: URL-based image references (preparation for future cloud storage integration)
- **UI Components**: Custom image carousel with touch/scroll support
- **Sample Data**: Unsplash URLs for development and demonstration purposes

## External Dependencies

### Core Services
- **Neon Database**: PostgreSQL hosting service (@neondatabase/serverless)
- **MapBox Platform**: Maps GL JS and Geocoding API for location services

### UI & Styling
- **Radix UI**: Comprehensive set of accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom theme configuration
- **Lucide React**: Icon library for consistent iconography

### Development & Build Tools
- **Vite**: Fast build tool with hot module replacement
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **Drizzle Kit**: Database migration and introspection tools

### Authentication & Security
- **Passport.js**: Authentication middleware with local strategy
- **Express Session**: Session management with PostgreSQL store
- **Zod**: Runtime type validation for API requests and forms

### Data & State Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with validation
- **Date-fns**: Date manipulation and formatting utilities
- **MapBox GL JS**: Interactive maps with custom styling and controls
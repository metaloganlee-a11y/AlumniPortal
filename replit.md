# DREEAM BRIDGE - 전주공업고등학교 졸업생 네트워크

## Overview

Dream Bridge is a comprehensive alumni network platform for Jeonju Technical High School graduates. The application serves as a career support system that connects alumni, provides job placement services, career counseling, and educational programs. The platform aims to facilitate networking between graduates and support their professional development through various services including employment information, mentoring opportunities, and document issuance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Routing**: Wouter for client-side routing with a simple Switch/Route structure
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Styling**: Tailwind CSS with CSS variables for theming and Korean font support (Noto Sans KR)
- **Component Structure**: Modular component architecture with reusable UI components in `/components/ui/`

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development**: Hot module replacement via Vite integration in development mode
- **Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage) as default
- **API Structure**: RESTful API design with `/api` prefix for all backend routes

### Data Storage Solutions
- **Database**: PostgreSQL configured via Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations and schema generation
- **Database Provider**: Neon Database serverless PostgreSQL
- **Connection**: Environment-based database URL configuration
- **Schema Location**: Shared schema definitions in `/shared/schema.ts`

### Authentication and Authorization
- **Session Management**: Connect-pg-simple for PostgreSQL-backed session storage
- **User Model**: Basic user schema with username/password authentication
- **Schema Validation**: Zod schemas for input validation integrated with Drizzle

### External Dependencies
- **Database**: Neon Database (@neondatabase/serverless) for serverless PostgreSQL
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **UI Components**: Radix UI primitives for accessible component foundations
- **Form Handling**: React Hook Form with Hookform resolvers for form validation
- **Icons**: Lucide React for modern icon set and Font Awesome for additional icons
- **Date Handling**: date-fns for date manipulation and formatting
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Build Tools**: Vite with React plugin and ESBuild for production builds
- **Development**: Replit-specific plugins for development environment integration

The architecture follows a full-stack TypeScript approach with shared types between frontend and backend, enabling type safety across the entire application. The modular component structure and abstracted storage layer provide flexibility for future enhancements and scaling.
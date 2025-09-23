# AI-Automation Audit Tool

## Overview

The AI-Automation Audit Tool is a self-service web application designed for marketing and sales teams to identify, score, and prioritize tasks for AI automation. The tool guides users through a comprehensive 4-step wizard workflow: task entry, impact rating, readiness rating, and results visualization. Users can evaluate tasks based on multiple factors (time investment, revenue influence, output value, complexity, skill requirements, and ball-drop risk) to make data-driven decisions about automation priorities. The final output includes quadrant charts and prioritized recommendations to help teams focus their automation efforts effectively.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a **React-based single-page application (SPA)** architecture built with TypeScript and Vite for fast development and building. The UI leverages **shadcn/ui component library** with Radix UI primitives for accessibility and consistent design patterns. State management follows a **local state approach** with React hooks, avoiding complex global state management for the wizard-based workflow.

**Design System**: The application implements a comprehensive design system inspired by productivity tools like Notion and Linear, featuring a teal-based color palette (primary: #003a50, secondary: #008e97, accent: #fc4c02) with Inter font typography. The system uses Tailwind CSS for utility-first styling with custom CSS variables for theme consistency.

**Component Structure**: The architecture follows a **modular component approach** with reusable UI components, wizard-step components, and example components for development. Key components include:
- Wizard navigation and progress tracking
- Interactive rating sliders with rubric guidance
- Data visualization using Recharts library
- Responsive table components with sorting capabilities
- Modal dialogs for data export and task descriptions

### Backend Architecture
The application uses a **minimal Express.js backend** with TypeScript, designed to serve the frontend and handle basic API routes. The server implements a simple storage interface pattern with an in-memory implementation for development, making it easy to later swap in persistent storage solutions.

**Development Setup**: The backend integrates Vite's development middleware for hot module replacement during development, while serving static assets in production builds.

### Data Storage Solutions
Currently implements **in-memory storage** using a Map-based approach for user data persistence during sessions. The codebase is structured with a storage interface pattern that abstracts the underlying storage implementation.

**Database Preparation**: The project includes Drizzle ORM configuration with PostgreSQL schema definitions, indicating preparation for persistent database storage. The schema includes user authentication tables with UUID primary keys and unique username constraints.

### External Dependencies

**UI Framework**: Radix UI provides the foundation for accessible component primitives (dialogs, sliders, accordions, etc.) with custom styling through shadcn/ui components.

**Data Visualization**: Recharts library handles the quadrant chart visualization and tooltip functionality for the results dashboard.

**Development Tools**: 
- Vite for build tooling and development server
- TypeScript for type safety
- Tailwind CSS for styling utilities
- ESBuild for production builds

**Database Integration**: Neon Database serverless PostgreSQL with Drizzle ORM for type-safe database operations, configured for easy deployment to cloud platforms.

**Form Handling**: React Hook Form with Zod validation for type-safe form state management and validation rules.

**Session Management**: Connect PG Simple for PostgreSQL-based session storage, preparing for user authentication and session persistence.
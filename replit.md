# CCX Practice - Medical Student Clinical Skills Training Platform

## Overview

CCX Practice is a web-based clinical skills training platform designed for medical students at SIU School of Medicine. The application provides simulated patient encounters with AI-powered virtual patients, real-time voice interactions, and comprehensive performance evaluation across multiple clinical competency domains.

The platform enables students to practice clinical encounters in a safe, repeatable environment with immediate feedback on history-taking, physical examination, differential diagnosis, diagnostic justification, testing strategy, and patient management skills.

## Recent Changes

**October 3, 2025**:
- ✅ **Faculty Case Authoring Tool**: Complete CRUD interface at `/faculty/cases` with 5-tab form, schema validation, and real-time updates
- ✅ **Expanded Case Library**: Added 6 new diverse cases (total 8) covering multiple specialties, year levels, and difficulty levels
- ✅ **WebSocket Voice Fix**: Corrected message type mismatch and payload validation for reliable voice interactions
- ✅ **Database Migration**: Migrated from in-memory storage to PostgreSQL with idempotent seeding
- ⚠️ **Known Issues** (deferred per user request): Database layer has type mismatches and non-idempotent operations to be addressed in future iteration

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture

**Frontend-Backend Pattern**: Monorepo structure with separate client and server directories sharing common schemas through a `shared` folder. The application uses a traditional client-server architecture with WebSocket support for real-time features.

**Technology Stack**:
- Frontend: React with TypeScript, Vite build system
- Backend: Express.js with TypeScript
- Real-time: WebSocket (ws library) for voice interactions
- UI: shadcn/ui components with Radix UI primitives and Tailwind CSS
- State Management: TanStack Query (React Query)
- Routing: Wouter (lightweight client-side routing)

### Data Layer

**Database**: PostgreSQL accessed via Drizzle ORM with Neon serverless driver (`@neondatabase/serverless`). The database is configured through environment variables (`DATABASE_URL`).

**Schema Design**: Type-safe schema definitions in `shared/schema.ts` using Drizzle's `pg-core` table definitions with Zod validation integration. Core entities include:
- `users`: Student profiles with year level and authentication
- `cases`: Clinical scenarios with patient data, exam findings, diagnoses, and evaluation criteria stored as JSONB
- `encounters`: Active and completed patient interactions with transcripts, exams, test orders, and documentation
- `evaluations`: Performance assessments with domain scores and feedback
- `userProgress`: Aggregate student performance metrics

**Storage Abstraction**: Interface-based storage layer (`IStorage`) with in-memory implementation for development and extensibility for production database integration.

### AI Integration

**OpenAI Services**: Two service layers for AI functionality:
- `openaiService`: Handles patient simulation, voice synthesis, and response generation using GPT-5 model
- `evaluationService`: Performs multi-domain performance assessment combining AI evaluation with rule-based scoring

**Voice Interaction Pipeline**:
1. Client captures audio via MediaRecorder API
2. WebSocket transmits audio to server
3. Server processes through OpenAI speech-to-text
4. AI generates contextual patient response
5. Response converted to speech and streamed back
6. Client plays audio response

### Frontend Architecture

**Component Organization**:
- `components/ui/`: Reusable shadcn/ui primitives
- `components/case/`: Case library and filtering components
- `components/dashboard/`: Performance visualization and stats
- `components/encounter/`: Active case interaction components (voice interface, physical exam, diagnostic orders, vital signs)
- `pages/`: Route-level page components
  - `pages/faculty-cases.tsx`: Faculty case authoring tool with full CRUD operations

**State Management Strategy**: 
- Server state via TanStack Query with custom `queryClient` configuration
- Local component state via React hooks
- Real-time state via WebSocket custom hooks (`useWebSocket`, `useVoice`)

**Path Aliases**: TypeScript path mapping for clean imports:
- `@/`: Client source directory
- `@shared/`: Shared schemas and types
- `@assets/`: Static assets

### Faculty Tools

**Case Authoring System** (`/faculty/cases`):
- **Full CRUD Operations**: Create, read, update, and delete clinical cases through a comprehensive dialog-based interface
- **5-Tab Form Structure**:
  1. Basic Info: Case metadata, difficulty, timing
  2. Patient Data: Demographics, risk factors, presentation
  3. Clinical Findings: Exam vitals, findings, lab results (JSON)
  4. Diagnosis: Correct diagnosis, differentials, critical actions
  5. Evaluation: 10-domain criteria with weights and key points (JSON)
- **Schema Validation**: Server-side validation using insertCaseSchema from shared schema ensures data integrity
- **Data Transformations**: Handles JSON parsing, comma-separated arrays, and nullable fields
- **Real-time Updates**: Cache invalidation and toast notifications for all operations
- **API Endpoints**:
  - POST /api/cases: Create case with full schema validation
  - PATCH /api/cases/:id: Update case with partial schema validation
  - DELETE /api/cases/:id: Delete case with JSON success response

### Real-Time Communication

**WebSocket Server**: Dedicated WebSocket server mounted at `/ws` path handling:
- Voice message streaming
- Patient response generation
- Audio playback coordination
- Connection state management

**Client Hooks**: Custom hooks abstract WebSocket complexity:
- `useWebSocket`: Connection management and message handling
- `useVoice`: Audio recording, playback, and transcription
- `useVoiceInteraction`: Combined voice interaction workflow

### Evaluation System

**Multi-Domain Assessment**: Six core competency domains:
- History Taking
- Physical Examination
- Differential Diagnosis
- Diagnostic Justification (DxJ)
- Testing Strategy
- Patient Management

**Hybrid Scoring**: Combines AI-powered narrative evaluation with rule-based deterministic checks for critical actions, time management, and testing appropriateness.

**Performance Tracking**: Aggregates encounter results into student progress metrics with domain-specific averages, strengths identification, and improvement recommendations.

### Development Architecture

**Build System**: Vite for frontend with React plugin, esbuild for backend bundling to ESM format. Development mode uses Vite middleware integration for HMR.

**Type Safety**: Strict TypeScript configuration with shared types between client and server. Drizzle-Zod integration ensures runtime validation matches database schema.

**Dev Tools**: Replit-specific plugins for error overlay, cartographer, and dev banner in development environment.

## External Dependencies

### Third-Party Services

**OpenAI API**: Core AI functionality for patient simulation and evaluation. Requires `OPENAI_API_KEY` environment variable. Currently configured for GPT-5 model (as of August 7, 2025).

**Neon Database**: Serverless PostgreSQL hosting via `@neondatabase/serverless` driver. Connection string provided through `DATABASE_URL` environment variable.

### Major NPM Dependencies

**UI & Styling**:
- `@radix-ui/*`: Accessible component primitives (20+ packages)
- `tailwindcss`: Utility-first CSS framework
- `class-variance-authority`: Type-safe variant management
- `lucide-react`: Icon library

**State & Data**:
- `@tanstack/react-query`: Server state management
- `drizzle-orm`: TypeScript ORM
- `drizzle-zod`: Schema validation
- `zod`: Runtime type validation

**Real-Time & Audio**:
- `ws`: WebSocket server implementation
- Browser MediaRecorder API for audio capture
- OpenAI TTS for voice synthesis

**Backend**:
- `express`: Web server framework
- `connect-pg-simple`: PostgreSQL session store (prepared for authentication)

**Development**:
- `vite`: Build tool and dev server
- `tsx`: TypeScript execution for development
- `esbuild`: Production bundling

### Authentication Ready

Session management infrastructure present (`connect-pg-simple`) but authentication implementation incomplete. User system schema exists with password field, indicating planned authentication feature.
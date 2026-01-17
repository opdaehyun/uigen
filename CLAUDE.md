# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Initial setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development
npm run dev              # Start dev server with Turbopack (http://localhost:3000)

# Build and run
npm run build            # Production build
npm run start            # Start production server

# Testing
npm run test             # Run Vitest tests
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx  # Run single test

# Linting
npm run lint             # Run ESLint

# Database
npm run db:reset         # Reset database (drops all data)
npx prisma generate      # Regenerate Prisma client after schema changes
npx prisma migrate dev   # Create and apply new migration
```

## Architecture

### Virtual File System (VFS)
The core of UIGen is a virtual file system that stores generated React components in memory without writing to disk. This enables:
- Real-time preview of generated components
- Browser-side JSX transformation via @babel/standalone
- Project persistence to SQLite for authenticated users

Key files:
- `src/lib/file-system.ts` - `VirtualFileSystem` class with CRUD operations, serialization
- `src/lib/contexts/file-system-context.tsx` - React context for VFS state management
- `src/lib/transform/jsx-transformer.ts` - Babel transforms JSX to ES modules, creates blob URLs for import maps

### AI Chat Integration
The AI generates React components using streaming with tool use:
- `src/app/api/chat/route.ts` - Chat API endpoint using Vercel AI SDK with Claude
- `src/lib/tools/str-replace.ts` - `str_replace_editor` tool (view, create, str_replace, insert commands)
- `src/lib/tools/file-manager.ts` - `file_manager` tool (rename, delete commands)
- `src/lib/prompts/generation.tsx` - System prompt for component generation

The AI writes to the VFS through these tools, and changes are reflected in both the code editor and live preview.

### Preview System
- `src/components/preview/PreviewFrame.tsx` - Sandboxed iframe preview
- JSX files are transformed to ES modules with blob URLs
- Import map injects React from esm.sh and maps local imports to blob URLs
- Tailwind CSS loaded from CDN, custom CSS collected from `.css` files

### Authentication
JWT-based auth with bcrypt password hashing:
- `src/lib/auth.ts` - Session management (create/verify/delete)
- `src/hooks/use-auth.ts` - Client-side auth hook
- Anonymous users can generate components but cannot persist projects

### Data Flow
1. User sends message → Chat API streams response with tool calls
2. Tool calls modify VFS → `onFinish` saves to Prisma if authenticated
3. VFS changes trigger refresh → PreviewFrame regenerates import map
4. Babel transforms JSX → Blob URLs created → iframe loads modules

### Database Schema (Prisma + SQLite)
- `User`: id, email, password, projects relation
- `Project`: id, name, userId (optional), messages (JSON), data (serialized VFS)

## Key Conventions

- Use comments sparingly. Only comment complex code.
- Entry point for generated apps is always `/App.jsx`
- Import alias `@/` maps to root of virtual file system
- All styling uses Tailwind CSS (v4), no inline styles
- React 19 + Next.js 15 with App Router
- Tests use Vitest + Testing Library with jsdom environment


### Database

- The database schema is defined in the @prisma/schema.prisma file. Reference it anytime you need to understand the structure of data stored in the database.
# Team Planner

Frontend assessment for **Panthoris** — a responsive personal and team task planner built with Next.js App Router.

## Stack

- Next.js (App Router)
- React + TypeScript (strict)
- Tailwind CSS v4
- shadcn/ui + Base UI
- Lucide React
- Zod
- localStorage persistence
- In-memory fake API (1s delay, 20% failure)

## Features

- Personal and Team workspaces with isolated task data
- Team roles: Owner, Member, Guest (permission-checked at the mutation layer)
- Task create, edit, status change, completion, and delete
- Five-task limit per workspace with upgrade dialog
- Loading skeleton, error/retry UI, and empty state
- Non-optimistic mutations through a fake API
- Tasks persist across refresh via localStorage

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript (`tsc --noEmit`) |
| `npm run pdf` | Generate the submission source-code PDF |

## Project structure

```text
src/
  app/                 # App Router entry and global styles
  components/
    ui/                # shadcn/ui primitives
    layout/            # App shell and chrome
    tasks/             # Task dashboard UI
    team/              # Role selector
  features/
    tasks/             # Domain logic, fake API, persistence
    workspace/         # Workspace and role state
  lib/                 # Shared utilities
```

## Deployment

Configured for Vercel with the default Next.js preset. No environment variables are required for the fake API build.

```bash
npx vercel login
npx vercel
npx vercel --prod
```

## Source PDF

Generate the submission source-code PDF:

```bash
npm run pdf
```

Output: `team-planner-source-code.pdf`

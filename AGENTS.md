# Repository Guidelines

## Project Structure & Module Organization
This repository currently stores analysis artifacts in `doc/` (for example, lab formula notes and source documents). The Vue app code should be added under `src/` and kept separate from documents.

Recommended layout:
- `src/views/`: page-level mobile screens.
- `src/components/`: reusable UI blocks (inputs, formula cards, result panels).
- `src/utils/`: pure calculation logic and unit converters.
- `src/assets/`: static images/icons.
- `public/`: static files served as-is.
- `tests/`: unit/integration tests.

## Build, Test, and Development Commands
Use standard Vue (Vite) scripts:
- `npm install`: install dependencies.
- `npm run dev`: start local development server.
- `npm run build`: generate production static assets.
- `npm run preview`: preview built files locally.
- `npm run lint`: run lint checks before commit.
- `npm run test:unit`: run unit tests.

If scripts are missing, align `package.json` to these names for team consistency.

## Coding Style & Naming Conventions
- Use 2-space indentation for `.vue`, `.ts`, `.js`, and JSON files.
- Prefer Vue 3 Composition API and `<script setup>`.
- Component files: `PascalCase` (example: `CoalFormulaCard.vue`).
- Utility modules/functions: `camelCase` (example: `calcAshContent.ts`).
- Keep calculation functions pure and deterministic; do not mix UI state into formula logic.

## Testing Guidelines
- Framework: Vitest + Vue Test Utils.
- Place tests as `tests/unit/*.spec.ts` or alongside modules as `*.spec.ts`.
- Cover every formula path, rounding rule, and edge input (zero/null/invalid).
- Run `npm run test:unit` before opening a PR.

## Commit & Pull Request Guidelines
No usable Git history is available in this folder, so follow Conventional Commits:
- `feat: add volatile-matter calculator`
- `fix: correct moisture rounding`

PRs should include:
- Clear scope and affected formulas/pages.
- Linked issue/task ID.
- Mobile screenshots (before/after) for UI changes.
- Test evidence (`npm run test:unit`, `npm run lint`).

## Security & Configuration Tips
- Do not commit real lab-sensitive records or personal data.
- Keep environment values in `.env.*` and commit only safe defaults in `.env.example`.

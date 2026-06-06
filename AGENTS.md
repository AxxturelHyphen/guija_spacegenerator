# Repository Guidelines

## Project Overview

Guija SpaceType is a Next.js 16 / React 19 browser tool for kinetic typography generation. The main user workflow lives at `/tools/kinetic-type` and renders/export canvas-based type scenes.

## Commands

- `pnpm dev` starts local development.
- `pnpm build` verifies production build.
- `pnpm start` serves a built app.

No dedicated lint or test script is defined in `package.json` yet.

## Code Layout

- `src/app/` contains Next.js App Router pages and global styles.
- `src/components/tools/kinetic-type/` contains the tool UI.
- `src/components/ui/` contains reusable primitive UI controls.
- `src/lib/kinetic-type/` contains scene drawing, presets, fonts, export helpers, and shared types.
- `public/fonts/kinetic/` contains local font assets used by the tool.

## Implementation Notes

- Preserve the existing browser-only canvas/export model for kinetic type features.
- Keep client-only browser APIs inside `"use client"` components or guarded utilities.
- Follow current TypeScript style: named exports, explicit shared types from `src/lib/kinetic-type/types.ts`, and `@/` imports for app-local modules.
- Keep UI dense and tool-like. Avoid landing-page treatment for the primary generator surface.
- Use existing UI primitives before adding new component patterns.

## Verification

Run `pnpm build` after code changes that touch app behavior, rendering, exports, or TypeScript types.

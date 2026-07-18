---
name: fifthnote-ui-designer
description: Generate or redesign UI for FifthNote, a React + Tailwind CSS v4 music-academy website (FastAPI + MongoDB backend). Use this skill whenever the user asks to design a page, build or redesign a component, add a new screen (dashboard section, admin page, modal, form, gallery/media view), or generally wants front-end work done for this project — even if they don't say "UI" or "design" explicitly (e.g. "add a testimonials section", "make the gallery page nicer", "I need a screen to manage bookings"). Always use this skill instead of generating ad-hoc styles or inventing a new visual language, so every screen keeps the existing warm cream-and-amber, serif-heading FifthNote look.
---

# FifthNote UI Designer

A skill for producing clean, responsive, production-ready React/JSX screens and components for
**FifthNote**, a music academy's marketing + admin website, that always look like they belong
to the same app.

## Tech stack (so generated code actually runs)

- **React 19 + Vite**, functional components with hooks — JSX files under `frontend/src/`.
- **Tailwind CSS v4**, CSS-first config — there is no `tailwind.config.js`. The only theme
  extension is `@theme { --font-display: ... }` in `frontend/src/index.css`. Don't create or
  look for a config file that doesn't exist; add new theme values to that `@theme` block if
  ever needed, and ask the user first since it's a shared file.
- **Icons: `lucide-react`** — `import { IconName } from "lucide-react"` and render
  `<IconName size={20} className="text-[#E38B1A]" />`. This is a React app: never use the
  `data-lucide` CDN-script pattern from static-HTML projects.
- **Routing**: `react-router-dom` v7 — routes are declared in `App.jsx`; admin-only routes are
  wrapped in `<AdminRoute>`.
- **Toasts**: `react-hot-toast` — call `toast.success(...)`/`toast.error(...)`; the visual style
  is centralized once in `main.jsx`'s `<Toaster toastOptions>`, don't restyle per call.
- **Forms/auth**: `@react-oauth/google`, plus a custom `AuthContext` (`useAuth()`) for session +
  admin login state.
- **Backend**: FastAPI + MongoDB, reached via `fetch(`${import.meta.env.VITE_BACKEND_URL}/api/...`)`
  with `credentials: "include"`. UI work should call existing endpoints (check `backend/main.py`
  and the relevant router file) — don't invent new API shapes without checking with the user.

## Core principles (non-negotiable)

1. **Never invent new colors, fonts, or radii.** Pull every value from
   `references/design-tokens.md`. If a genuinely new need doesn't map to an existing token,
   propose the addition explicitly rather than hardcoding a one-off hex value.
2. **Icons must be meaningful, never decorative filler**, and always `lucide-react` — never
   emoji as icons in production UI.
3. **Reuse bundled patterns first.** Before building a modal, form, nav, gallery grid, or
   section from scratch, check `references/component-patterns.md` and the real files it points
   to (`components/ui/Modal.jsx`, `components/ui/Field.jsx`, `BookingModal.jsx`,
   `LoginModal.jsx`, `Gallery.jsx` + `Lightbox.jsx`, `pages/dashboard/*.jsx`). Adapt, don't
   redesign.
4. **Match the "warm music-academy" vibe** — cream paper background, amber accent, serif
   (`font-display`) headings, generously rounded cards, soft shadows. This is an editorial,
   welcoming academy site, not a flashy SaaS dashboard: avoid gradients, saturated non-brand
   colors, or heavy neon shadows.
5. **Responsive by default**, mobile-first, following the breakpoints already used everywhere
   (`sm:` ≈640px, `lg:` ≈1024px). Keep `min-h-11` (and `min-w-11` for icon-only buttons) on every
   interactive element — an established touch-target convention in this codebase.
6. **Don't touch backend/API logic or working data-fetching code as a side effect of a UI ask.**
   If a new screen needs a new endpoint or a change to shared files (`App.jsx` routing,
   `frontend/index.html`, `index.css`), say so and confirm before changing them — this is a
   presentation-layer skill, not a license to refactor logic.

## Workflow

1. **Identify what's being requested** — a new page, a new component, or a redesign of
   something existing. If the user references an existing screen, Read it first so the
   redesign preserves working structure (state, handlers, IDs, form field names) and only
   changes presentation.
2. **Load `references/design-tokens.md`** for the full color/font/radius/shadow/spacing palette
   — this is what keeps things consistent across sessions.
3. **Check `references/component-patterns.md`** for a matching starting point:
   - `components/ui/Modal.jsx` + `components/ui/Field.jsx` — base modal shell + icon-input,
     the foundation for any new dialog or form
   - `components/BookingModal.jsx` / `components/auth/LoginModal.jsx` — form-inside-modal
     patterns (dense multi-field vs. single-purpose)
   - `pages/Gallery.jsx` + `components/Lightbox.jsx` — masonry media grid + fullscreen viewer
   - `pages/dashboard/{Hero,About,Owner}.jsx` — marketing section layout (centered heading +
     amber divider, two-column feature grid)
   - `pages/GalleryUpload.jsx` (behind `components/AdminRoute.jsx`) — admin-only screen pattern
4. **Build/adapt the output** as a JSX file inside `frontend/src/pages` or
   `frontend/src/components`, matching the existing folder split (public pages vs.
   `pages/dashboard` marketing sections vs. admin-gated routes). Never produce a standalone
   static HTML file — this is not a plain-HTML project.
5. **Icon setup**: just import what's needed per file from `lucide-react`; no global script tag
   is required or used in this project.
6. **Sanity-check before delivering**:
   - Do all colors/fonts/radii trace back to `references/design-tokens.md` (no stray hex)?
   - Does every icon clearly match its label's meaning?
   - Does the layout hold up at `sm:` and `lg:` breakpoints, mobile-first?
   - Do interactive elements keep `min-h-11`/`min-w-11`?
   - Does a submitting/loading state exist for anything that hits the backend (disabled button,
     "Verb…ing" label, `react-hot-toast` success/error)?
   - If new copy/headings were added, did you use `font-display` for headings and leave body
     text on the default Poppins body font?

## Known project gotcha

Neither `Cormorant Garamond` nor `Poppins` is actually loaded via a webfont `<link>` anywhere in
the repo (see `references/design-tokens.md` for details) — they currently render on their CSS
fallback. Don't silently "fix" this by editing `frontend/index.html` as a side effect of an
unrelated task; flag it to the user first since it's a shared file affecting every page.

## When something doesn't fit an existing pattern

If the user asks for a screen type with no bundled equivalent (e.g. a bookings-management
dashboard, a testimonials carousel, a pricing/courses page), design it fresh using the tokens
and principles above, placed in the correct folder (`pages/` for a routed page, `components/` for
a reusable piece, `components/ui/` if it's a generic primitive like `Modal`/`Field`). Then ask
the user whether it's worth documenting here as a new reusable pattern for next time.

## Reference

See `references/design-tokens.md` for the full extracted color/font/radius/shadow/spacing token
list, and `references/component-patterns.md` for complete code patterns of every reusable piece
referenced above.
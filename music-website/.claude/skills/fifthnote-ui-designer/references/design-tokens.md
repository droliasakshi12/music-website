# FifthNote design tokens (extracted from the live codebase)

There is no `tailwind.config.js` — this project uses **Tailwind CSS v4's CSS-first config**.
The only theme extension lives in `frontend/src/index.css`:

```css
@import "tailwindcss";

@theme {
  --font-display: "Cormorant Garamond", Georgia, serif;
}

body {
  margin: 0;
  background-color: #F8F4EC;
  font-family: "Poppins", sans-serif;
}
```

Everything else (color, radius, shadow) is applied ad hoc via Tailwind utility classes and
arbitrary-value hex codes directly in JSX (`bg-[#E38B1A]` etc.) rather than named theme tokens.
Treat the hex values below as the de-facto palette — reuse them verbatim, don't approximate
with a different Tailwind swatch.

## Color palette

| Token (informal name) | Value | Where it's used |
|---|---|---|
| Paper / page background | `#F8F4EC` | every `<section>` background, `<body>`, navbar background |
| Ink (primary text) | `#1B1B1B` | headings, body copy, nav links, account name |
| **Primary accent (amber)** | `#E38B1A` | headings emphasis (`italic` span), dividers, leading icons, primary buttons, focus border on inputs, active toggle states |
| Accent hover | Tailwind `orange-600` | hover state for every `bg-[#E38B1A]` button — there's no custom dark-amber shade defined, hover consistently falls back to Tailwind's built-in `orange-600`/`orange-500` |
| Alternate CTA orange | `#F97316` (= Tailwind `orange-500`) | some form submit buttons (admin sign-in, booking submit) — functionally interchangeable with `#E38B1A` for solid CTA buttons, not a distinct semantic color |
| Modal / raised surface | `#FFFDFC` | `Modal.jsx` card background, `CropModal.jsx` card background, toast background |
| Warm muted divider | `#E9D9C0` | `About.jsx` stat-row top border |
| Card background (white) | `bg-white` | course/skill cards in `About.jsx` |
| Secondary text | `gray-600` / `gray-700` / `gray-800` | paragraph copy, captions |
| Muted/placeholder text | `gray-400` / `gray-500` | helper text, disabled-ish labels |
| Default border | `gray-200` | input borders, card borders |
| Secondary button border | `gray-300` | cancel/secondary buttons (e.g. CropModal cancel) |
| Overlay scrim | `bg-black/60` + `backdrop-blur-md` | every modal and the lightbox |
| Warning / low-res notice | `text-amber-700 bg-amber-50 border-amber-200` | `CropModal.jsx` low-resolution warning |
| Admin badge | `bg-[#E38B1A] text-white` pill | "Admin" chip in `Navbar.jsx` |

**Do not** introduce blues, purples, or saturated "SaaS" colors — every existing screen stays
inside cream/ink/amber + Tailwind's neutral grays.

## Fonts

- **Display** (`font-display` utility): `"Cormorant Garamond", Georgia, serif` — used for all
  section headings (`h1`/`h2`/`h3`), modal titles, quote blocks, and a few CTA button labels.
- **Body** (default, no utility needed): `"Poppins", sans-serif` — set once on `<body>`.

> ⚠️ **Known gap, not a design choice**: neither font is actually loaded anywhere in the repo.
> There is no Google Fonts `<link>` in `frontend/index.html`, no `@import url(...)` in
> `index.css`, and no local `@font-face`. Both fonts are currently rendering on their fallback
> (`Georgia`/serif and the system sans-serif) unless a visitor happens to have them installed
> locally. If a task depends on the real Cormorant Garamond / Poppins rendering, flag this to
> the user before adding a `<link>` to `frontend/index.html` — it's a shared file, not something
> to change silently as a side effect of an unrelated UI task.

## Radius scale (as actually used, largest surfaces get the roundest corners)

| Class | Used for |
|---|---|
| `rounded-lg` / `rounded-xl` | small buttons, compact inputs |
| `rounded-2xl` | default — most cards, buttons, standard modals, gallery images |
| `rounded-3xl`, `rounded-[20px]`, `rounded-[32px]`, `rounded-[40px]` | large modals, hero/feature images, the lightbox image |
| `rounded-full` | pills (Admin badge), avatars, the little heading divider bar |

## Shadows

| Class | Used for |
|---|---|
| `shadow-sm` | navbar, small cards, gallery thumbnails |
| `shadow-lg` | primary CTA buttons |
| `shadow-2xl` | hero image, About/Owner feature photos |
| `shadow-[0_20px_60px_rgba(0,0,0,0.25)]` | the shared `Modal.jsx` card |

## Spacing / layout rhythm

- Section wrapper: `bg-[#F8F4EC] py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8`
- Content wrapper inside every section: `max-w-7xl mx-auto` (narrow forms use `max-w-2xl`)
- Two-column feature layout: `grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center`
- Heading divider: `<div className="w-30 h-[2px] bg-[#E38B1A] mx-auto mt-7 rounded-full" />` directly under every centered `h2`
- Eyebrow label (optional, above/below a heading): `text-[#E38B1A] uppercase tracking-[3px] sm:tracking-[6px] text-xs sm:text-sm`
- **Touch targets**: every interactive element (buttons, icon buttons, links used as buttons) carries `min-h-11` (and `min-w-11` when icon-only) — this is a deliberate accessibility convention, keep it on anything new.

## Icons

- Library: **lucide-react** (`import { IconName } from "lucide-react"`) — this is a React app,
  never use the `data-lucide` CDN-script pattern.
- Leading/decorative icons (on inputs, section headers, footers) are consistently colored
  `text-[#E38B1A]`.
- Icon choices seen so far: `User`, `Menu`, `X`, `LogIn`, `Mail`, `Lock`, `Eye`/`EyeOff`,
  `Shield`, `ArrowLeft`, `Phone`, `Calendar`, `Music2`, `Music`, `ChevronLeft`/`ChevronRight`,
  `UploadCloud`, `MessageSquare`. Pick icons that match their label's meaning the same way
  (e.g. `Music2` for course/genre fields, `Shield` for security/privacy reassurance copy).
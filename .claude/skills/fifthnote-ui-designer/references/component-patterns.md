# FifthNote reusable component patterns

Real files in the repo to adapt from, before designing anything new. Paths are relative to
`frontend/src/`.

## Base primitives — always reuse, never re-implement

### `components/ui/Modal.jsx`
The shell for every modal in the app: fixed full-screen `bg-black/60 backdrop-blur-md` overlay,
click-outside-to-close, Escape-to-close, body-scroll lock, centered `#FFFDFC` card with
`rounded-3xl sm:rounded-[20px]` and the shared drop shadow, a top-right `X` close button.
Accepts `open`, `onClose`, `widthClass` (default `sm:max-w-lg`), `paddingClass` (default
`p-5 sm:p-8 md:p-10`), and renders `children`. **Any new modal/dialog wraps this component**
instead of hand-rolling the overlay/close/escape logic again (see `CropModal.jsx` as the one
exception, which duplicates the overlay because it needs a much larger custom body — prefer
`Modal.jsx` unless you have that same constraint).

### `components/ui/Field.jsx`
Icon-prefixed text input: absolutely-positioned Lucide icon (`text-[#E38B1A]`) on the left,
`sr-only` label (visually hidden but accessible), input with `border-gray-200
focus:border-[#E38B1A]`. Props: `id`, `label`, `icon` (a Lucide component), `wrapperClass`,
`inputClass` (default `pl-12 sm:pl-14 pr-4 py-3.5 sm:py-4 rounded-2xl` — pass a tighter
`compactInputClass` like BookingModal does for dense multi-field forms). Use this for every
labeled text/email/tel/number input; only drop to a raw `<input>` for things `Field` can't
express (e.g. the password show/hide toggle in `LoginModal.jsx`, or a `<select>`).

## Section / page patterns

### Marketing section (`pages/dashboard/Hero.jsx`, `About.jsx`, `Owner.jsx`)
```jsx
<section className="bg-[#F8F4EC] py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
  <div className="w-full max-w-7xl mx-auto">
    <div className="text-center mb-12 lg:mb-20">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl text-[#1B1B1B] font-display">
        Section Title
      </h2>
      <div className="w-30 h-[2px] bg-[#E38B1A] mx-auto mt-7 rounded-full" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
      {/* image side: rounded-2xl/rounded-3xl shadow-2xl object-cover */}
      {/* copy side: text-gray-700 leading-7 sm:leading-9 paragraphs */}
    </div>
  </div>
</section>
```
Use this shape for any new "about/feature/testimonial" style section on the home page.

### Form-in-modal (`components/BookingModal.jsx`, `components/auth/LoginModal.jsx`)
Wrap `Modal`, center a heading (`font-display`, optional Lucide icon above it), lay fields out
with `Field`, dense multi-field forms use `grid grid-cols-1 md:grid-cols-2 gap-3` with
`compactInputClass`, single-purpose forms stack with `grid gap-5`. Submit button spans full
width or is centered with `min-w-[180px]`, always `disabled={submitting}` with a
`disabled:opacity-60 disabled:cursor-not-allowed` state and a "Verb…ing" label swap
(`"Booking..." `/ `"Signing In..."`) while submitting. A reassurance footer
(`<Shield size={18} className="text-[#E38B1A]" />` + "Your information is secure…") appears
under every form that collects personal data.

### Admin-gated page (`pages/GalleryUpload.jsx`, wrapped by `components/AdminRoute.jsx`)
Same section/heading pattern as marketing pages, but with an `"Admin Only"` eyebrow label
instead of the usual eyebrow copy, and a narrower `max-w-2xl` content column since it's a
single form rather than a two-column layout. Any new admin screen should be added as a route
inside `<AdminRoute>` in `App.jsx`, following this file's structure.

### Gallery grid (`pages/Gallery.jsx` + `components/Lightbox.jsx`)
`react-responsive-masonry` with `columnsCountBreakPoints={{ 350: 1, 640: 2, 1024: 3 }}` and
`gutter="24px"`; each tile is `rounded-2xl shadow-sm` with a hover
`group-hover:opacity-90 group-hover:scale-[1.02]` micro-interaction; clicking a tile opens
`Lightbox.jsx`, a full-screen `bg-black/60 backdrop-blur-md` viewer with keyboard arrow
navigation and `rounded-[32px]` images. Loading state is a grid of
`animate-pulse bg-gray-200 rounded-2xl h-64` skeletons; empty state is a centered Lucide icon
+ "coming soon" message in `text-gray-600` with the icon in `text-[#E38B1A]`. Reuse this whole
pattern for any other "grid of media with a fullscreen viewer" need.

## Buttons

```jsx
// Primary CTA
className="px-8 py-3 min-h-11 bg-[#E38B1A] text-white uppercase tracking-wide text-sm
  font-semibold rounded-xl hover:bg-orange-600 transition shadow-lg"

// Secondary / ghost
className="px-8 py-3 min-h-11 bg-white text-[#E38B1A] border border-[#E38B1A] uppercase
  tracking-wide text-sm font-semibold rounded-xl hover:bg-orange-50 transition"

// Text / link-style button
className="text-sm text-gray-400 hover:text-[#E38B1A] transition underline underline-offset-4"
```
Solid CTA buttons sometimes use `#F97316` instead of `#E38B1A` (admin sign-in, booking submit)
— either is correct for a primary action, `#E38B1A` is the more common default.

## Toasts

Don't pass a custom `style` per `toast.success()/toast.error()` call — the brand styling
(cream background, ink text, amber border, `Cormorant Garamond`, 18px) is centralized once in
the `<Toaster toastOptions={{...}}>` in `main.jsx`. Just call `toast.success("message")` /
`toast.error("message")` and it inherits the site style automatically.

## Data fetching convention

Every page/component that talks to the backend uses:
```js
const backend_url = import.meta.env.VITE_BACKEND_URL;
const res = await fetch(`${backend_url}/api/...`, {
  method: "POST",
  headers: { "Content-Type": "application/json" }, // or FormData without this header
  credentials: "include", // cookies for session auth
  body: JSON.stringify(payload),
});
```
UI work should call an **existing** FastAPI endpoint (check `backend/main.py` and the relevant
`backend/*.py` router file first) rather than inventing a new API shape — coordinate with the
user if the screen needs a backend change, since that crosses from UI into API/logic territory.
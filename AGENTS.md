# AGENTS.md

Aurelia Grand Hotel: a single-page React app with a public marketing site and an admin ERP.
No backend, database, or auth — all state is in the browser.

## Commands

Use pnpm (`pnpm-lock.yaml` is the real lockfile; `bun.lock` is a 0-byte leftover).

- `pnpm dev` — Vite dev server on port 3000, host 0.0.0.0
- `pnpm build` — production build to `dist/`
- `pnpm lint` — typecheck only (`tsc --noEmit`, TypeScript 7). This is the whole verification story: there are no tests, no ESLint, no formatter config.
- `pnpm clean` runs `rm -rf`, which fails in PowerShell. Delete `dist/` manually on Windows.

## Architecture

- Entry: `src/main.tsx` → `src/App.tsx` (`ThemeProvider` → `MotionConfig reducedMotion="user"` → `HotelProvider` wraps everything).
- No router. Navigation is hash-based: `#/admin/<module>` for admin, `#/` or `#public` for the public site. `App.tsx` parses `window.location.hash` on load and on `hashchange`.
- `AdminModule` in `src/types/hotel.ts` is the module source of truth. Adding a module touches four places: the union, `ADMIN_NAV_ITEMS` in `src/components/admin/AdminLayout.tsx`, a `case` in `renderAdminModule()` in `App.tsx`, and a view component. Several views share one file (e.g. `CrmAndFinanceViews.tsx`).
- State lives in one context: `src/context/HotelContext.tsx`. The whole state is JSON-persisted to `localStorage` under `aurelia_erp_state_v2`, seeded from `src/data/demoSeed.ts` (`DEMO_*` arrays are the expanded, deterministic demo dataset generated on top of the anchor constants in `src/data/seedData.ts`; `INITIAL_*` in `seedData.ts` are the original anchors and per-slice fallbacks).
  - To add a persisted slice, update `PersistedState`, both branches of `loadInitialState`, `resetDemoData`, and the provider value.
  - Stale data after a shape change usually means the old localStorage payload; Settings → reset (`resetDemoData`) or clear `aurelia_erp_state_v2` (and `aurelia_erp_state_v1` legacy). `resetDemoData` clears both keys.
  - New record IDs go through `nextEntityId(prefix, collection)` (max existing numeric suffix + 1) — do not reintroduce hardcoded length offsets.
- Business rules belong in context actions, never in views — actions cascade across modules: creating a booking updates room status, payments, and customers; `Checked Out` sets the room to Cleaning and adds a housekeeping task; a maintenance ticket with `blocksBooking` forces the room to Maintenance and blocks bookings; cancelling a food order restores stock; a vehicle booking flips the vehicle to Booked and back on completion.
- Reuse `isRoomBookableForRange`, `datesOverlap`, and `calcNights` for date/availability logic instead of re-deriving it in components.
- The public site reads the same context (rooms, food, fleet, gallery, website settings) and writes concierge inquiries via `submitInquiry`. `website.published === false` renders a draft banner.
- The demo dataset is anchored to "today" = `2026-12-16`: ~48 rooms, ~144 bookings, ~82 customers, ~268 payments, ~140 expenses, ~33 food items, ~251 stock movements, ~110 food orders, ~14 vehicles, ~55 vehicle bookings, ~48 housekeeping tasks, ~20 maintenance tickets, ~32 gallery items, ~26 inquiries. Keep generated data coherent when editing `demoSeed.ts` (active bookings must not overlap per room, blocking maintenance only on room 302, room statuses derived at the bottom of the generator, anchor IDs retained).

## Styling

- Tailwind CSS v4 through `@tailwindcss/vite`; there is no `tailwind.config.js`. Tokens are declared in `@theme` in `src/index.css`.
- Use the semantic tokens with explicit dark pairs: `bg-light-surface dark:bg-dark-surface`, `text-light-on-surface dark:text-dark-on-surface`, `px-gutter-lg`, `text-headline-md`, `font-label`, `rounded-md`. Raw palette classes (`slate-*`, `zinc-*`) are not used anywhere.
- Dark mode applies to the **whole UI** (public site + admin ERP). `ThemeProvider`/`useTheme` in `src/context/ThemeContext.tsx` persists the choice under `aurelia_theme` (default follows `prefers-color-scheme`), toggles `dark` on `<html>`, and sets `colorScheme`.
- `.dark` in `src/index.css` remaps every `--color-light-*` token to its `--color-dark-*` counterpart, so existing `light-*` utilities follow the theme automatically; status tokens (`success`/`warning`/`error` + containers) and accent container are overridden under `.dark` too. Native form controls, placeholders, `option`, accent-color, and scrollbars are styled in the base layer.
- Fixed brand surfaces stay dark in both themes (`bg-deep-navy`, `text-pure-white`, `bg-muted-teal`, `bg-warm-champagne`) — e.g. admin sidebar, public hero, footer — because remapped `light-*` tokens invert under `.dark`.
- `@media print` resets `.dark` tokens to the light palette so printed folios/reports stay readable.
- Motion uses `framer-motion` with shared variants in `src/components/motion.ts` (`EASE_OUT`, `fadeUp`, `fadeIn`, `staggerContainer`, `staggerItem`, `modalBackdrop`, `modalPanel`, `revealOnScroll`). Reuse `Modal` and `Pagination` from `src/components/admin/AdminUi.tsx` for admin dialogs and long tables; `BookingModal` is its own animated modal.
- Add `no-print` to chrome that must not appear on printed pages (`window.print()` in `RoomBookingsView`).
- Icons are Material Symbols ligatures (`<span className="material-symbols-outlined">bed</span>`) loaded from Google Fonts in `index.html`. `lucide-react` is installed but unused.

## Gotchas

- Images are hotlinked Google URLs in `DESIGN_IMAGES` (`src/data/seedData.ts`, re-exported from `demoSeed.ts`). Render them through `SafeImage` so failures degrade to an icon placeholder instead of a broken image.
- `framer-motion` is a runtime dependency; `pnpm-workspace.yaml` `allowBuilds` entries (`@google/genai`, `esbuild`, `protobufjs`) must stay `true` for installs to succeed.
- `vite.config.ts` has a build-only plugin copying `src/assets` → `dist/src/assets` so root-relative `/src/assets/...` URLs keep working. The directory does not exist yet; the comment says not to remove it.
- Unused AI Studio template leftovers: `express`, `dotenv`, `esbuild`, `tsx`, `@google/genai`, `GEMINI_API_KEY`/`.env.example`, `metadata.json`, the `@` → repo-root alias (imports are all relative), and the generic `README.md`. There is no server and no Gemini call — do not build features assuming either exists.
- `DISABLE_HMR=true` turns off HMR *and* file watching by design (AI Studio); don't "fix" that config.
- `design/*.html` are static Tailwind-CDN mockups of the original design, not app code. Implement changes under `src/`.
- Not a git repository: no branches, CI, or commit hooks to consult.

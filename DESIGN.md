# PhotoQen Design Direction

Design Read: Editorial photography portfolio and client studio hub for Indonesian university graduates (mobile-first) and engaged couples in Banjarmasin / Kalimantan Selatan, in a warm printed-monograph editorial style with split-tone category voice, dial ENERGY 3 / RHYTHM 3 / MOTION 2.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## Brand Identity
- Name: PhotoQen (text wordmark set in Cormorant Garamond Semibold, zero fabricated icon logo)
- Location: Banjarmasin, Kalimantan Selatan
- Categories: Wisuda (sharp, dynamic rhythm, fast pricing and group splits) and Nikahan (warm, unhurried, full-session documentary storytelling)
- Identity motif: subtle optical viewfinder corner marks on featured frames and contact-sheet index numerals (`01`, `02`, `03`)

## Verified Color System (WCAG AA Checked)

### Warm Editorial Light (Default)
- Background canvas: `#FAF7F2` (warm alabaster paper)
- Secondary surface: `#F1ECE3` (linen surface)
- Primary ink: `#181615` (charcoal ink, 16.88:1 on `#FAF7F2`)
- Muted ink: `#57524C` (7.23:1 on `#FAF7F2`, 6.57:1 on `#F1ECE3`)
- Deliberate accent: `#8F411E` (terracotta bronze, 6.68:1 on `#FAF7F2`; white text on accent 7.14:1)
- Interactive border: `#736B63` (4.90:1 on `#FAF7F2`)
- Structural hairline: `#DDD5C9`
- Functional status (always paired with text): Available `#2E5A44` (7.38:1), Booked/Error `#A62626` (6.71:1)

### Dark Gallery Mode (User Toggle)
- Background canvas: `#121110` (obsidian matte)
- Card surface: `#1C1A18` (warm charcoal)
- Primary ink: `#F5F1EA` (ivory, 16.75:1 on `#121110`)
- Muted ink: `#B8B0A6` (8.80:1 on `#121110`, 8.10:1 on `#1C1A18`)
- Deliberate accent: `#E6936B` (warm copper, 7.86:1 on `#121110`; `#121110` ink on accent 7.86:1)
- Interactive border: `#8C847B` (5.12:1 on `#121110`, 4.71:1 on `#1C1A18`)
- Structural hairline: `#2C2825`
- Functional status (always paired with text): Available `#7FC49E` (9.24:1), Booked/Error `#F28B82` (7.90:1)

## Typography Decisions (R-06)
- Editorial Serif (`Cormorant Garamond`): used for Nikahan headlines, journal narrative titles, pull quotes, and the PhotoQen wordmark because its high-contrast proportions mirror printed photo monographs and wedding albums.
- Editorial Sans (`Plus Jakarta Sans`): used for Wisuda bold headlines, UI navigation, pricing tables (`tabular-nums`), and form controls because it balances modern assertiveness with clean Indonesian readability on mobile screens.
- Fluid scale via `clamp()` so headlines and spacing step down deliberately on mobile without desktop overflow.

## Restraint & Dose Caps
- Radius: crisp editorial `2px` on photographs, frames, and inputs; `4px` on action buttons. No pill-shaped everything.
- Glassmorphism: strictly capped at sticky navbar background and lightbox caption bar (max 2 elements).
- Shadows: flat paper hierarchy; shadow reserved only for floating contextual WhatsApp bar, modal lightbox, and Before-After drag handle.
- Motion: hover/focus panel expansion on Split-Gate, interactive Before-After comparison with keyboard and single-click step alternatives (WCAG 2.5.7), subtle Framer Motion section reveals gated by `prefers-reduced-motion: reduce`. Zero endless pulsing or floating animations.
- Icons: minimal purpose-built inline SVGs for photography and interface actions; zero emoji and zero generic sparkle/AI icons.

## Honest Content Policy (R-17, R-18, R-23, R-38)
- Sample portfolio sessions, client quotes, pricing baselines, calendar bookings, and demo private galleries (`DEMO-WISUDA`, `DEMO-NIKAH`) are explicitly labeled as Contoh/Demo so visitors never mistake sample showcase data for fabricated real client claims.
- Zero invented statistics (no "500+ klien", no fake uptime or review counts).

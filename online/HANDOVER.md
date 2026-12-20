# GLO online store — handover

**Page:** https://www.candidcineframe.com/online/ (test launch; `noindex` until it moves to GLO's own domain)
**Staff photo page:** https://www.candidcineframe.com/online/files/#<token> (the link is written into each order's notes)
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty). Setup SQL: `setup-online.sql` in this folder (applied as migration `glo_online_store`).
**Design source:** Claude Design files Main/Builder/Art `.dc.html` from the GLO handover Drive folder.

## How the page is built
- `tpl/Main.html`, `tpl/Builder.html`, `tpl/Art.html` are the approved design templates, nearly as designed, with `{{holes}}`, `sc-if`, `sc-for`, `dc-import`.
- `dc.js` is a small renderer for those templates (patches the page in place, so typing and sliders keep focus).
- `main.js`, `builder.js`, `art.js` hold the logic (the design's `renderVals()`, wired to real data).
- `app.js` starts it: loads prices/holidays/booked slots from `glo_public_info()`, the border list from `borders/list.json`, and the out-of-stock list from the app's `gallery/site/borders-out.json`.
- `borders/` holds the real border photos copied from the Glo Studio app (`assets/borders`, `<code>-s.jpg` strip and `<code>-c.jpg` corner). Keep the codes the same as the app. When the app gets new borders, copy the photos and update `list.json`.
- After changing a file, bump its `?v=` in `index.html` / `app.js` so phones load the new copy.

## What the public page can do in Supabase (nothing else)
- `glo_public_info()` — prices from `co/gd/cfg/items`, holidays, booked sitting times, contact, policies.
- `glo_public_order(p)` — works out prices again on the server, adds 5% off frames for 3–4 frames, 10% for 5+, and writes `co/gd/orders/<id>` with series `OG-`, next seq, `OG-000N`. Status `new`, assigned to the first name in settings `counterOrder` (so the counter gets the app's new-order pop-up and beep), `pays: []`, and the notes start with "ONLINE ORDER · PAYMENT PENDING". The full web detail is under `web`.
- `glo_public_book(p)` — sittings (Convocation 30 min, Family 1 hour, Studio 15 min), 30-minute slots in opening hours (Mon–Sat 9–7, Sundays and holidays 10–6), saved as an OG order with a `sitting` line and `web.kind = booking`, price 0 (agreed at the studio).
- `glo_order_files(tok)` — list of photos for the staff photo page.
- Photo uploads go to the public bucket `web-orders` under `t/<24 random chars>/`. Anyone can upload images there (50 MB each); nobody can list the bucket. The anon role has no access to `public.docs` at all.

## Open items
- Delivery charge (Uber/PickMe): not decided — the page says the charge is confirmed before sending.
- Gift prices other than the double-side frame: the counter estimates on WhatsApp.
- About story text and real photos: still to decide (a short neutral line is in `main.js`, `story`).
- Size groups Small/Medium/Large: as in the design, not yet confirmed.
- Bank details for transfers: not on the page; the counter sends them on WhatsApp.
- "Chat with GLO" opens WhatsApp for now. The in-app customer inbox is still to be built in the Glo Studio app.
- The app shows OG orders like any other order but has no "waiting for payment" status; the notes say to wait for the transfer.
- Photos in `web-orders` are not deleted automatically yet.

## Important
This repo is the *built* website (exported from the private repo candid-cineframe, site-v2). If the site is rebuilt from source, copy `online/` (like `projects/`) into the source's `public/` folder first or it will be lost.

## Change log
- 2026-12-20 v1: first test launch. Design rebuilt from the Claude Design source; orders, bookings and photo uploads connected to Supabase; real border photos.

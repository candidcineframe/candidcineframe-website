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

## 20 Dec 2026 · round 1 feedback (Vasanth)
- Header: GLO wordmark logo (img/), small About/Help links by search, no category menu. Person icon opens "My profile" sheet (sign-in planned; shows what is saved on this phone and order/booking numbers placed on this phone).
- Scrolling offer banner; quick-book bar (sitting, day, time dropdowns) above the builder.
- WhatsApp always opens in a new tab (anchor target=_blank; chat uses a temporary anchor click).
- Basket, photos and work in progress saved on the phone (IndexedDB 'glo-online', key 'builder'); name/phone and order numbers in localStorage (glo.me, glo.orders).
- Frame builder: border width explanation, finished outer size, warning + "Too wide" tag when moulding > ~1/5 of the photo's short side (Builder.maxBorder).
- Booking v2 (migration glo_online_booking_v2): Convocation / Family / Studio portrait / Passport & visa, each with duration + photos (or type + copies), visa country, 4 days ahead, 5/15-minute steps, busy-time flag (PLACEHOLDER: Sundays/holidays all day, other days from 4 pm), payment pending note. Prices still agreed on WhatsApp.
- Chat: quick answers first, then name + WhatsApp number required, auto-reply "within 10 minutes" (closed-hours text outside opening hours).
- Footer: About + badge, "ground floor" (was wrongly "first floor, no lift"), contact buttons, one-line shop links. Help answers shortened. "Shop by need" removed (cards cover it).
- Still to do: chat inbox in GLO Studio app with 10-minute escalation to Vasanth (needs push), customer sign-in (code channel to decide), real sample photos, busy surcharge amount, sitting prices, payment method.
- 20 Dec (later): colours back to the original Calm & Elegant palette (ink #1F2B27, green #1E3A34, accent #D8BD84, soft #EFE7D8, tint #F7F3EC) at Vasanth's request; Book a sitting made compact (one card: sitting, options, day/time dropdowns, name/phone, Book). Keep this palette unless Vasanth decides otherwise.

## Round 2 (20 Dec 2026) — showcase, authorised strip, photos
- "What we make" is now a rolling showcase (main.js `SHOW`): Authorised studio, Passport & visa (Rs 1,000), Visa sizes, Print sizes, Frames (Glass/Duro/Canvas), Canvas, Prints, Albums, Restoration, Gifts. It auto-advances every ~4 s, pauses for 7 s after a touch, and stops under reduced motion. Info cards open a bottom sheet (state `info`).
- Government authorised strip under the header, in GLO's own words (no government/DRP/Kodak/Canon logos). Links to the Immigration list (GLO is no. 54, Colombo). NIC is walk-in only: no NIC price, booking or order.
- About card + stats restored; Shop by need restored with real photos; sittings show photos. New sitting "Baby & newborn" (30 min / 1 hour, 5 / 10 photos are placeholders); migration glo_online_booking_baby allows it in glo_public_book.
- Photos in img/w/ are cropped from Vasanth's posters folder (originals have white print borders, trimmed). Convocation has no photo yet ("Photo soon").
- Canvas is info-only (WhatsApp ask) until sizes/prices are set; the frame builder still has Glass and Duro.

## Round 3 (20 Dec 2026): phone layout
- Phones (720px and narrower) open straight on the builder at `m/` (redirect in index.html head). Desktop unchanged.
- `m/index.html`: one-page phone builder (Frame, Print, Design, Gift; 3 tabs each), basket and checkout. Prices from glo_public_info, borders from borders/list.json + borders-out.json, orders through glo_public_order and the web-orders bucket, same as desktop. Basket and work in progress are kept on the phone (IndexedDB `glo-phone`).
- Prints and gifts upload the photo as shown in the preview (crop, zoom, colour baked in). Frames upload the original plus an edits note. Canvas goes in as a design quote ("Canvas print"). Stand/Hang goes in the frame note.
- Home on phones = `?home`: `phone-home.js` adds the fixed top bar and the Frame/Print/Design/Gift row, and hides the desktop header strips and the embedded builder. Main's go() sends phones to `m/`.
- Chat: no name/number up front; the message goes to WhatsApp. The in-site inbox is still Phase 2.

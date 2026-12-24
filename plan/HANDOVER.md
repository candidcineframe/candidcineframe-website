# Client link (Candid Cine Frame) — handover

**Page:** https://www.candidcineframe.com/plan/  (public: packages, prices, free dates, short videos, reserve)
**Source:** this page is built from `quote.html` in the glo-studio repo (same code; website paths: media from `/media/`, logos in this folder, Supabase key inline). Change quote.html first, then copy it here with the same path changes.
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty). The page can only call `ccf_public_offer()`, `ccf_public_busy(from,to)` (dates only), `ccf_public_book()` and `ccf_public_enquire()`.
**Owner edits:** GLO Studio → CCF → Settings → packages (prices) and → Client link (extras, sample films, reviews, short videos).
**After booking:** the private couple page is still at candidcineframe.github.io/glo-studio/couple.html.

## Logo (owner, 24 and 25 Dec 2026)
The logo is redrawn as a sharp drawing, same design. Never stretch, recolour or redraw it. Files and the full table: `assets/` and HANDOVER.md, section "Logos", in the repo `candidcineframe/glo-studio`.
- Small places: the camera with spaced capitals C C F (`ccf-mark.svg`). Some room: camera and full name side by side (`ccf-side.svg`). Large places only: the full logo with the line below (`ccf-logo.png`).
- Dark backgrounds use the `-white` file, never a colour filter. The slate version is `ccf-side-slate.svg`. The only colour in the logo is the small red mark.
- No tiny letters that are hard to read. Typed text is always "Candid Cine Frame", three words.
- This website still shows the old logo files. Change them only when the owner has seen it.

## Important
This repo is the *built* website (exported from the private repo candid-cineframe, site-v2). If the site is rebuilt from source, copy `plan/` (like `projects/` and `online/`) into the source's `public/` folder first or it will be lost.

## Change log
- 2026-12-20 v1: Dusty blue and linen look (owner's choice), real CCF logo, free/busy date strip, short video spots. Needs setup-availability.sql applied for the date strip.

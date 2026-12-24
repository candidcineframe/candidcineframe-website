# Client link (Candid Cine Frame) — handover

**Page:** https://www.candidcineframe.com/plan/  (public: packages, prices, free dates, short videos, reserve)
**Source:** this page is built from `quote.html` in the glo-studio repo (same code; website paths: media from `/media/`, logos in this folder, Supabase key inline). Change quote.html first, then copy it here with the same path changes.
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty). The page can only call `ccf_public_offer()`, `ccf_public_busy(from,to)` (dates only), `ccf_public_book()` and `ccf_public_enquire()`.
**Owner edits:** GLO Studio → CCF → Settings → packages (prices) and → Client link (extras, sample films, reviews, short videos).
**After booking:** the private couple page is still at candidcineframe.github.io/glo-studio/couple.html.

## Logo (owner, 24 and 25 Dec 2026)
One official logo everywhere, never redrawn, stretched or recoloured: the full logo from the home page of www.candidcineframe.com (`brand/logo-full.png` there).
- On this page: `ccf-logo.png` (black) on light, `ccf-logo-white.png` on dark. No slate version. Icons ("bright glass" set, 25 Dec 2026), the same as on the website: `apple-touch-icon.png` for phones (`icons/app-180.png` there) and `tab-48.png` for the browser tab. Never a GLO icon.
- When a logo file changes, raise its `?v=` in the page.
- Typed text is always "Candid Cine Frame", three words.
- Turned down by the owner: the small camera with C C F, and the camera with the name beside it on this page.

## Important
This repo is the *built* website (exported from the private repo candid-cineframe, site-v2). If the site is rebuilt from source, copy `plan/` (like `projects/` and `online/`) into the source's `public/` folder first or it will be lost.

## Change log
- 2026-12-20 v1: Dusty blue and linen look (owner's choice), real CCF logo, free/busy date strip, short video spots. Needs setup-availability.sql applied for the date strip.

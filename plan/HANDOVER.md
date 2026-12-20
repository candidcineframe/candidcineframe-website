# Client link (Candid Cine Frame) — handover

**Page:** https://www.candidcineframe.com/plan/  (public: packages, prices, free dates, short videos, reserve)
**Source:** this page is built from `quote.html` in the glo-studio repo (same code; website paths: media from `/media/`, logos in this folder, Supabase key inline). Change quote.html first, then copy it here with the same path changes.
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty). The page can only call `ccf_public_offer()`, `ccf_public_busy(from,to)` (dates only), `ccf_public_book()` and `ccf_public_enquire()`.
**Owner edits:** GLO Studio → CCF → Settings → packages (prices) and → Client link (extras, sample films, reviews, short videos).
**After booking:** the private couple page is still at candidcineframe.github.io/glo-studio/couple.html.

## Important
This repo is the *built* website (exported from the private repo candid-cineframe, site-v2). If the site is rebuilt from source, copy `plan/` (like `projects/` and `online/`) into the source's `public/` folder first or it will be lost.

## Change log
- 2026-12-20 v1: Dusty blue and linen look (owner's choice), real CCF logo, free/busy date strip, short video spots. Needs setup-availability.sql applied for the date strip.

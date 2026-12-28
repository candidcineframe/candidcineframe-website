# Client link (Candid Cine Frame) — handover

**Page:** https://www.candidcineframe.com/plan/  (public: packages, prices, free dates, short videos, reserve)
**Source:** this page is built from `quote.html` in the glo-studio repo (same code; website paths: media from `/media/`, logos in this folder, Supabase key inline). Change quote.html first, then copy it here with the same path changes.
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty). The page can only call `ccf_public_offer()`, `ccf_public_busy(from,to)` (dates only), `ccf_public_book()` and `ccf_public_enquire()`.
**Owner edits:** GLO Studio → CCF → Settings → packages (prices) and → Client link (extras, sample films, reviews, short videos).
**After booking:** the private couple page is still at candidcineframe.github.io/glo-studio/couple.html.

## Important
This repo is the *built* website (exported from the private repo candid-cineframe, site-v2). If the site is rebuilt from source, copy `plan/` (like `projects/` and `online/`) into the source's `public/` folder first or it will be lost.

## Change log
- 2026-12-28 (LIVE 28 Dec 2026, about 5:50 PM Colombo, owner: "Yes, put it live"; undo: website branch backup-2026-12-28-before-package-crew): every package with a crew shows who comes, how long, what we cover, the extra hour price, and what one crew cannot do; new "Quick answers" under the packages. Why: a customer still asked how many photographers come with Silver Digital. One team = 1 photographer + 1 videographer (owner, about Silver; Basic the same, confirmed by the owner). Gold = 5 people: 2 photographers, 2 videographers, 1 assistant (owner, 28 Dec 2026). Platinum = 7 people: 2 photographers, 2 videographers, 1 for the slider, 1 for the drone, 1 for behind the scenes (owner, 28 Dec 2026). Prices and hours come from the live settings; no database change.
- 2026-12-20 v1: Dusty blue and linen look (owner's choice), real CCF logo, free/busy date strip, short video spots. Needs setup-availability.sql applied for the date strip.

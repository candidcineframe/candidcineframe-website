# Client link (Candid Cine Frame) — handover

**Page:** https://www.candidcineframe.com/plan/  (public: packages, prices, free dates, short videos, reserve)
**Source:** this page is built from `quote.html` in the glo-studio repo (same code; website paths: media from `/media/`, logos in this folder, Supabase key inline). Change quote.html first, then copy it here with the same path changes.
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty). The page can only call `ccf_public_offer()`, `ccf_public_busy(from,to)` (dates only), `ccf_public_book()` and `ccf_public_enquire()`.
**Owner edits:** GLO Studio → CCF → Settings → packages (prices) and → Client link (extras, sample films, reviews, short videos).
**After booking:** the private couple page is still at candidcineframe.github.io/glo-studio/couple.html.

## Logo (owner, 24 and 25 Dec 2026)
One official logo everywhere, never redrawn, stretched or recoloured: the full logo from the home page of www.candidcineframe.com (`brand/logo-full.png` there).
- On this page: `ccf-logo.png` (black) on light, `ccf-logo-white.png` on dark. No slate version. `apple-touch-icon.png` is the Candid Cine Frame icon, the same as `apple-icon.png` on the website. Never a GLO icon.
- When a logo file changes, raise its `?v=` in the page.
- Typed text is always "Candid Cine Frame", three words.
- Turned down by the owner: the small camera with C C F, and the camera with the name beside it on this page.

## Important
This repo is the *built* website (exported from the private repo candid-cineframe, site-v2). If the site is rebuilt from source, copy `plan/` (like `projects/` and `online/`) into the source's `public/` folder first or it will be lost.

## Visits (owner, 29 Dec 2026; LIVE since then; way back: website branch backup-2026-12-29-before-visit-counter)
- The last block of the script counts visits and time through `ccf_plan_visit` (glo-studio: `setup-plan-visits.sql`). `?k=` + 12 letters is one customer's own link, made in GLO Books, Quotations, "Price page visits". The switch is there too; while it is off, or before the script has run, the page shows and counts nothing.
- Kept: when, how many seconds, first time on this phone or not, and the link. Never add names, numbers, internet addresses or what they looked at without asking the owner; the words on the page say what we count, so change them together.
- `&check=1` is never counted: use it for our own team and for tests.
- This file is ahead of `app/quote.html` (like the changes of 28 Dec): edit here.

## Change log
- 2026-12-30 (LIVE 30 Dec 2026, owner pressed "Yes, and the price fix"; undo: website branch backup-2026-12-30-before-whatsapp-buttons): every WhatsApp button opens our own chat with the words typed in. "Save link on WhatsApp" and "Save on WhatsApp" opened WhatsApp without a number, so customers had to look for ours; they are now "Message us on WhatsApp". The last page has "Copy link and PIN"; the PIN is never in a message to us. Vasanth on a call: "they have to find the phone number".
- 2026-12-29 (LIVE 30 Dec 2026, owner pressed "Yes, and the price fix"; undo: website branch backup-2026-12-30-before-whatsapp-buttons): Build your own no longer adds an extra team (Rs 75,000) for the groom's side when the matching package is Platinum, which already covers both sides. Found by trying every step like a customer.
- 2026-12-29 (LIVE, owner: "Yes, put it live"): visits and time are counted, each new customer can have an own link, a small note says so with a button to refuse. Vasanth: "I have to make sure whether ... are they using it", "Yeah, you build it, so we will send from the next customer".
- 2026-12-28 (LIVE 28 Dec 2026, about 5:50 PM Colombo, owner: "Yes, put it live"; undo: website branch backup-2026-12-28-before-package-crew): every package with a crew shows who comes, how long, what we cover, the extra hour price, and what one crew cannot do; new "Quick answers" under the packages. Why: a customer still asked how many photographers come with Silver Digital. One team = 1 photographer + 1 videographer (owner, about Silver; Basic the same, confirmed by the owner). Gold = 5 people: 2 photographers, 2 videographers, 1 assistant (owner, 28 Dec 2026). Platinum = 7 people: 2 photographers, 2 videographers, 1 for the slider, 1 for the drone, 1 for behind the scenes (owner, 28 Dec 2026). Prices and hours come from the live settings; no database change.
- 2026-12-20 v1: Dusty blue and linen look (owner's choice), real CCF logo, free/busy date strip, short video spots. Needs setup-availability.sql applied for the date strip.

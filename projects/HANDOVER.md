# My Projects Board — handover

**Page:** https://www.candidcineframe.com/projects/  (private, owner sign-in only)
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty), tables `board_items`, `board_notes`, `board_log`.
**Access:** Row Level Security — only the owner's auth user can read or write. Anon has no access. Nothing private is stored in this public repo.

## How any session updates the board
Use the Supabase connector (execute_sql) on project ajwmbvwpyaojattengty:
- Read: `select * from board_items order by n;`  and new notes: `select * from board_notes where status='new' order by at;`
- Update a card: `update board_items set done=..., next=..., you=..., h=..., pct=..., s=... where n=..;`
- Answer a note: `update board_notes set status='done', reply='short reply' where id='..';`
- Log it: `insert into board_log(item,change) values (n,'what changed');`
Fields: co = glo | ccf | me ; s = live | build | plan | idea | soon ; pct 0-100.
The page refreshes itself (realtime) when anything changes.

## Important
This repo is the *built* website (exported from the private repo candid-cineframe, site-v2).
If the site is rebuilt from source, copy `projects/` (and the robots.txt lines) into the source's `public/` folder first or it will be lost.

## Change log
- 2026-12-12 v1: board moved from the claude.ai artifact to Supabase + this page. 18 items loaded. Old artifact kept as backup.
- 2027-01-02: page now loads every note (was only the newest 80), in batches of 500. Previous version: git commit c19fdb0.
- 2027-01-02: "Show all notes" button on every card with more than 3 notes, and a "Notes not linked to a project" section. Previous version: git commit c5a7faf.

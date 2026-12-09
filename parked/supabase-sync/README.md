# Parked: Supabase account sync

Not loaded by any page. Progress is saved locally only (`localStorage`).

To bring sync back, revert the commit that parked it (`git log -- parked/`), which restores:
- `sync.js` at the repo root and `supabase/schema.sql`
- the two `<script>` tags (supabase-js CDN + `/sync.js`) in `app/index.html` and `verse-wheel/index.html`
- `all()` / `replaceAll()` in `progress.js`
- the sign-in row in the progress card (`syncRow()` in `app.js`) and `.pc-sync*` styles
- the README section

Full original version: commit `66d978f`.

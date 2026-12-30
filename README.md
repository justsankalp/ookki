# Ūkki · ஊக்கி

[Open the vision](https://ookki.sankalp.life) · [Begin the atlas](https://ookki.sankalp.life/#study) · [Storage and backups](https://ookki.sankalp.life/#settings)

An institution in the making, rooted in Bharat. How can people with unusual ideas get the time, tools and funding to improve life? The study atlas starts with energy, intelligence and manufacturing.

## Fiction

[Open the fiction shelf](https://ookki.sankalp.life/#fiction) from the home page or Library. Choose a genre, search by title, author or original language, or use **Surprise me**. Each title has a permanent link, optional notes and its own reading status. Choose **For later** to save a book. Notes and status use the same backup and account sync as the study shelves.

The [Solarpunk shelf](https://ookki.sankalp.life/#fiction/solarpunk/novels) opens on novels. Choose [Solarpunk only](https://ookki.sankalp.life/#fiction/solarpunk/novels/only) to exclude related fiction. Use **Hide sequels** for standalones and first volumes, or search for a series by name. The format menu also includes shorter works and collections. [All formats](https://ookki.sankalp.life/#fiction/solarpunk/all), [core selection](https://ookki.sankalp.life/#fiction/solarpunk/only) and [free reads](https://ookki.sankalp.life/#fiction/solarpunk/free) include the full range of formats. Two individual stories also appear in the Arizona State University collections.

The public lists are in `src/fiction.json` and `src/solarpunk.json`. Keep each short alphabetic ID stable, since it also links private notes, shelf status and URLs. The illustrated bindings are original genre motifs. The linked publishers, authors, libraries and public-domain collections provide edition details or reading access.

## One sitting

1. Decide whether to fund Bhabha’s proposed institute or three university grants. Write down what you would expect in two years.
2. Open the case. Read the historical note and the inaugural address. Mark sources consulted independently from finishing a book.
3. Revise your decision with a page reference. Earlier versions remain available in the editor. Save a reminder to return to.
4. Compare Bhabha with Jamsetji on one shared question. Record a principle and an experiment that might disprove it.

## Personal data

No account is needed for local use. The live site supports optional sync. Create a separate Ūkki account in [Storage and backups](https://ookki.sankalp.life/#settings), confirm your email, then sign in on each device. To transfer work created before signing in, use **Copy local entries** on the original device. Entries, progress, sketches and attachments live in IndexedDB for this browser and origin. Draft text in a tab is temporary. Press **Save entry** to keep an entry, including attachments of up to 8 MB total. Recording requires a secure context, a supported browser and microphone permission. Revisions retain old attachments. Use a personal device.

**Export ZIP** regularly. Keep the archive private. It includes Markdown with the latest notes, original attachments and a JSON history including progress. **Restore ZIP** merges revisions by ID, including revisions made on other devices. The latest device timestamp determines the current version. Only restore trusted archives. Large archives require sufficient free memory. Clearing site data can erase unsynced work. The site and reading list are public. Do not commit personal files.

## Development

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for the local database policy checks and `npm run build` to refresh `docs/`. GitHub Pages serves that directory from `main`. Preserve the custom domain in `public/CNAME`. See `public/NOTICE.txt` for third-party notices.

The site ships with a complete curated catalog in `src/catalog.json`. The optional Python importer in `tools/` requires openpyxl and a separate workbook. It is unnecessary for the build. Review the resulting public fields before publishing. Append new readings and cases to preserve positional IDs. Reorder study phases through the interface.

## Optional Supabase setup

The deployed build connects to a dedicated Supabase project. A fresh build from source starts with sync disabled unless you configure the environment. To enable it on your own deployment, use a fresh project.

1. Run `schema.sql` in the SQL editor. Set the Auth site URL to the actual deployment URL. Configure email authentication. For a private group restrict registrations and invite only the intended members.
2. Put the project URL and **publishable** key in the ignored `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. All Vite client variables become public. Never use secret or service role credentials.
3. Rebuild. Test with two accounts before using personal material. Verify that each sees only its own notebook and both can read only deliberately submitted Circle posts.
4. Export the local ZIP before signing in. Once signed in, use **Copy local entries** or restore the ZIP to copy study history into that account. Separate account caches remain in this browser after sign-out.

Signed-in devices exchange new revisions on save, focus, reconnection and at 30-second intervals while visible. The journal stores attachments inline. Revisions are append-only, including old files. This is designed for a small notebook. Watch storage, keep independent backups, and test provider limits for larger entries. Database access rules isolate accounts. Data is not end-to-end encrypted. All signed-in readers can see text posted to Circle. Authors can withdraw their posts.

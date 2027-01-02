# Huzaifa Computer

Website and admin panel for [Huzaifa Computer](https://www.huzaifacomputer.pk), a printer shop in
Hafeez Centre, Lahore. Built with Next.js, Tailwind CSS and SQLite, and hosted on cPanel.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill it in
mkdir -p data public/photos
npm run dev
```

The admin panel is at `/admin/login`.

## Check it

```bash
npm run check    # formatting, lint, types and tests
npm run format   # fixes the formatting
```

## Release it

Open pull requests into `dev`, the test site at https://staging.huzaifacomputer.pk.

The live site still runs the older code on `main`, on Vercel with Supabase. Do not merge `dev` into `main` before the
live site has moved to cPanel too.

### The test site on cPanel

A push to `dev` builds the site on GitHub and puts the result on the `staging-build` branch. GitHub then opens
`update-staging.php` on the test site, which runs `update-staging.sh`. That downloads the build, switches to it, and
switches back if the site does not open.

| Folder in cPanel | What is in it |
| --- | --- |
| `~/staging-app` | `app.js`, which loads `site/server.js`. `site` points to one of the last 3 builds in `releases` |
| `~/staging-data` | `shop.db` with products, offers and store details, and `admins.json` |
| `~/public_html/staging.huzaifacomputer.pk` | `photos`, and `update-staging.php` |

`DATA_DIR` and `PHOTOS_DIR` are set in "Setup Node.js App". To go back to an older build, point `site` at it and
restart the app there. After a change to the `update-staging` files in `scripts`, upload them to cPanel again.

The host backs up all of these every night. Restore them in cPanel under "JetBackup 5". Restart the app after
restoring `shop.db`.

## Add an admin

Type the password after running this. It adds the admin to `admins.json` in `DATA_DIR`.

```bash
read -rs password && echo "$password" | node --env-file=.env.local scripts/add-admin.mjs person@example.com
```

Then copy the new lines to `admins.json` in cPanel. Run it again with the same email to change a password.

## Copy the shop from Supabase

`scripts/copy-from-supabase.mjs` makes a new `shop.db` and downloads the photos. It needs `SUPABASE_URL` and
`SUPABASE_KEY`, and copies hidden products only with the secret key. Delete it after the live site has moved.

## Change the code

[AGENTS.md](AGENTS.md) has a map of the code, the code and design rules, and a review checklist.

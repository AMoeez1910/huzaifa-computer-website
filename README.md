# Huzaifa Computer

Website and admin panel for [Huzaifa Computer](https://www.huzaifacomputer.pk), a printer shop in
Hafeez Centre, Lahore. Built with Next.js, Tailwind CSS and Supabase, and hosted on Vercel.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

The admin panel is at `/admin/login`.

## Check it

```bash
npm run check    # formatting, lint, types and tests
npm run format   # fixes the formatting
```

## Release it

Open pull requests into `dev`, the test site at https://staging.huzaifacomputer.pk. Merging `dev` into `main` updates the live site, and
applies any new file in `supabase/migrations` to the live database.

### The test site on cPanel

A push to `dev` runs the checks, builds the site on GitHub and puts the result on the `staging-build` branch. GitHub
then opens `update-staging.php` on the test site, which runs `update-staging.sh`. That downloads the build, switches
to it, and switches back if the site does not open.

The files are in `~/staging-app`. `app.js` loads `site/server.js`, and `site` points to one of the last 3 builds in
`releases`. To go back to an older one, point `site` at it and restart the app in "Setup Node.js App". After a change
to the two files in `scripts`, upload them to cPanel again: the `.sh` to `~/staging-app`, the `.php` to
`~/public_html/staging.huzaifacomputer.pk`.

## Add an admin

Create the user in Supabase under Authentication, then run:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'person@example.com';
```

## Change the code

[AGENTS.md](AGENTS.md) has a map of the code, the code and design rules, and a review checklist.

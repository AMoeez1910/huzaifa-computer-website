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

Open pull requests into `dev`, the test site. Merging `dev` into `main` updates the live site, and
applies any new file in `supabase/migrations` to the live database.

## Add an admin

Create the user in Supabase under Authentication, then run:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'person@example.com';
```

## Change the code

[AGENTS.md](AGENTS.md) has a map of the code, the code and design rules, and a review checklist.

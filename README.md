# Huzaifa Computer

Website and admin panel for Huzaifa Computer, a printer shop in Hafeez Centre, Lahore.
Built with Next.js, Tailwind CSS and Supabase, and hosted on Vercel.

## Run it locally

```bash
npm install
npx vercel login
npx vercel link
npx vercel env pull .env.local
npm run dev
```

Without Vercel access, copy `.env.example` to `.env.local` and fill it in. For local work keep
`NEXT_PUBLIC_ENVIRONMENT=Local`, so your visits stay out of Google Analytics.

## Checks

```bash
npm run lint
npm run typecheck
npm test
```

`npm test` runs the database migrations on a throwaway database. GitHub runs all three on every pull
request and on pushes to `dev` and `main`.

## Database

Migrations live in `supabase/migrations`. When a new one reaches `main`, the **Deploy database**
workflow tests it, lists what will run, then applies it to the live database. Files that already ran
are skipped.

Set it up once, before the first merge to `main`:

1. In Supabase, turn off new sign-ups and remove any user who should not be an admin. The first
   migration makes every account created before 28 December 2026 an admin.
2. Review the policies on `printers` and `accessories`. The second migration replaces all of them.
3. Create a Supabase access token and save it as the GitHub secret `SUPABASE_ACCESS_TOKEN`:
   `gh secret set SUPABASE_ACCESS_TOKEN`.

To preview without changing anything, run the workflow by hand from the Actions tab and leave
"Only list what would run" ticked.

| Migration | What it does |
| --- | --- |
| `..._admins_and_site_settings` | Adds the list of admins and the saved offer and store details |
| `..._lock_catalogue_to_admins` | Lets only admins change products |
| `..._track_product_updates` | Records when a product last changed, for the sitemap |
| `..._correct_product_details` | Fills blank descriptions and corrects model names |
| `..._official_names_and_toner` | Uses official model names and names the toner each printer takes |

The site also works before they run, using the defaults in `lib/settings-schema.ts`.

To add an admin, create the user in Supabase under Authentication, then run:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'person@example.com';
```

## Admin panel

Sign in at `/admin/login`.

- **Products**: details, photos, prices, discounts, stock and visibility. Copy a product to start a
  similar one.
- **Offers**: the dates, discount and message of the current offer.
- **Store details**: phone, WhatsApp, address and opening hours, used across the site and in Google results.

Changes made here show on the site right away. Changes made directly in Supabase take up to 5 minutes.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/(store)` | Public pages |
| `app/admin` | Admin panel and its server actions |
| `lib/collections.ts` | Landing pages such as `/collections/hp-printers` |
| `lib/seo.ts`, `lib/structured-data.ts` | Titles, descriptions and JSON-LD |
| `lib/share-image.tsx`, `app/share` | The image shown when a product link is shared |
| `app/llms.txt`, `app/sitemap.ts`, `app/robots.ts` | Files for AI assistants and search engines |
| `lib/analytics.ts` | Google Analytics events |
| `lib/pricing.ts` | How product and offer discounts combine |

## Analytics events

| Event | When |
| --- | --- |
| `generate_lead` | Someone taps WhatsApp or a phone number |
| `view_item` | A product page opens |
| `search` | Someone searches the product list |
| `select_promotion` | Someone taps the offer |

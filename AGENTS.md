# Working on Huzaifa Computer

A printer shop's website and its admin panel. Next.js App Router, React, Tailwind CSS v4 and
SQLite, hosted on cPanel. There is no checkout: every product page leads to WhatsApp or a phone call.

Two kinds of people use it. Customers in Pakistan, mostly on phones, who want a price and a way to
order. The shop owner, who is not technical, and adds products in the admin panel.

Setup, database and deploy steps are in `README.md`.

## Before you start

1. Find the part you need in the [map](#map). Reuse what is there before you write something new.
2. Keep the change small. Do not add options, layers or packages that nothing needs yet.
3. Never invent facts about the shop, such as warranty, delivery times, stock or reviews. Ask.

## Before you finish

```bash
npm run format   # Prettier, also sorts Tailwind classes
npm run check    # format, lint, types and tests, the same as GitHub runs
npm run build
```

Then look at the page you changed at 320px, 390px and 1280px wide, and use it: filter, save, go back.

## Map

Imports go one way: `app` → `components` → `hooks` → `services` → `repositories` → `lib`. Page-level
server components may read from `services` themselves, and hooks call the server actions. `utils`, `schemas`, `constants` and
`types` can be used everywhere, and never import from the folders above.

| Folder | What goes in it |
| --- | --- |
| `app` | Routes. Pages load data and pass it to components. `app/admin/actions.ts` has every server action |
| `components` | What people see, grouped by where it is used |
| `hooks` | State and behaviour of client components |
| `services` | Business rules: what the shop shows, offers, sign-in. No queries. Server only |
| `repositories` | Queries, one file per table, and nothing else. Server only |
| `lib` | `lib/database.ts` opens the database and runs new migrations |
| `migrations` | SQL that Drizzle makes from `schemas/tables.ts`. Do not edit it |
| `schemas` | The database tables, Zod rules for saved data, and the types that come from them |
| `utils` | Pure functions |
| `constants` | Fixed values, text and lists |
| `types` | Types used by more than one file |

### Components

**`components/shared`**, for any page

| File | Use it for |
| --- | --- |
| `contact-button.tsx` | Every WhatsApp or call button. Adds the link, the icon and the analytics event |
| `contact-link.tsx` | A WhatsApp or call link inside text |
| `search-input.tsx` | A search box with its icon |
| `option-select.tsx` | A dropdown made from a list of options |
| `breadcrumbs.tsx` | The trail at the top of a page, with its JSON-LD |
| `json-ld.tsx` | Structured data for search engines |
| `google-analytics.tsx` | The Google tag, only on the live site |
| `printing-animation.tsx` | The animation on the "not found" page |

**`components/layout`**, around every shop page

| File | What it is |
| --- | --- |
| `navbar.tsx`, `mobile-menu.tsx` | The header, and its menu on phones |
| `footer.tsx` | Address, map, opening hours and links |
| `announcement-bar.tsx` | The strip for the current offer |
| `logo.tsx` | Logo and shop name, also used in the admin panel |

**`components/homepage`**: `category-row.tsx`, `hero.tsx`, `brand-row.tsx`, `bulk-orders.tsx` and
`ordering.tsx`, in the order they appear.

**`components/catalog`**, for product lists and product pages

| File | What it is |
| --- | --- |
| `catalog-page.tsx` | A whole list page: `/printers`, `/accessories` and every collection |
| `catalog-browser.tsx`, `filter-panel.tsx` | Search, sorting, filters and results |
| `product-page.tsx` | A whole product page |
| `product-gallery.tsx`, `product-specs.tsx` | Its photos and its details table |
| `product-grid.tsx`, `product-card.tsx` | A grid of products, and one product in it |
| `price-tag.tsx` | A price, with the old price when it is on offer |
| `stock-badge.tsx` | "In stock" in green, "Out of stock" in dark |
| `price-facts.tsx` | The price summary under a list |
| `view-item-event.tsx` | Tells analytics that a product was opened |

**`components/admin`**

| File | What it is |
| --- | --- |
| `fields.tsx` | `Section`, `TextField`, `SelectField`, `ChoiceField` and `SwitchField`. Build every form from these |
| `settings-form.tsx` | Title, save button and layout of a settings page |
| `campaign-form.tsx`, `store-form.tsx` | Offers, and store details |
| `product-table.tsx`, `product-row.tsx` | The product list, with prices and switches that save on their own |
| `product-form.tsx` | Add and edit a product |
| `printer-fields.tsx`, `photo-field.tsx`, `more-options.tsx` | Parts of the product form |
| `description-editor.tsx` | The text editor |
| `delete-product.tsx` | The delete button and its question |
| `admin-nav.tsx`, `login-form.tsx` | The tabs, and the sign-in form |

**`components/ui`** holds shadcn/ui parts, cut down to what the site uses. They keep the shadcn style.

### Hooks

| File | What it does |
| --- | --- |
| `use-admin-action.ts` | Runs a server action, shows the result as a message, says if it is still running |
| `use-catalog-filters.ts` | Filters, sorting and search, kept in the address |
| `use-product-form.ts` | State and saving of the product form |
| `use-product-list.ts` | Search, views and quick edits of the admin list |
| `use-photo-upload.ts` | Uploads photos |

### Data and helpers

| File | What it has |
| --- | --- |
| `constants/routes.ts` | Every path on the site |
| `constants/navigation.ts` | Header, footer, admin and social links |
| `constants/env.ts` | Every environment variable |
| `constants/site.ts`, `constants/styles.ts` | Name, map and image sizes; shared link styles |
| `constants/catalog.ts` | Brands, categories, filters and sorting |
| `constants/collections.ts` | Landing pages such as `/collections/hp-printers` |
| `constants/contact.ts` | WhatsApp messages and order button text |
| `constants/settings.ts` | Weekdays, and the store details used when none are saved |
| `constants/homepage.ts`, `constants/repair.ts`, `constants/admin.ts` | Content of those pages |
| `repositories/products.ts`, `repositories/settings.ts` | Products, and the saved offer and store details |
| `repositories/sessions.ts`, `repositories/sign-in-tries.ts` | Who is signed in, and recent tries to sign in |
| `repositories/admins.ts` | Reads `admins.json` |
| `services/catalog.ts` | Products as the shop shows them |
| `services/admin-catalog.ts` | Products and settings for the admin panel, hidden ones too |
| `services/settings.ts` | Store details and the current offer |
| `services/auth.ts` | Admin sign-in and its limit on tries, and who is an admin |
| `services/photos.ts` | Saves and reads product photos |
| `schemas/tables.ts` | The database tables |
| `schemas/product.ts`, `schemas/settings.ts` | What may be saved |
| `utils/routes.ts`, `utils/url.ts` | Paths with a product or collection in them, and full addresses |
| `utils/pricing.ts`, `utils/campaign.ts` | Prices, discounts and offer dates |
| `utils/catalog.ts`, `utils/catalog-filters.ts`, `utils/collections.ts` | Product text, filtering, and matching products to collections |
| `utils/cartridges.ts` | Which toner fits which printer, from the numbers in their text |
| `utils/contact.ts`, `utils/navigation.ts` | Contact links, opening hours and menus |
| `utils/seo.ts`, `utils/structured-data.ts` | Titles, descriptions and JSON-LD |
| `utils/share-image.tsx` | The picture shown when a link is shared |
| `utils/rich-text.tsx`, `utils/product-form.ts` | Showing descriptions, and turning a saved product into form values |
| `utils/password.ts` | Password hashes |
| `utils/analytics.ts` | Google Analytics events |
| `utils/shrink-image.ts`, `utils/option.ts`, `utils/cn.ts` | Small photos before upload, dropdown options, class names |

## Code conventions

Lint checks the ones marked with *.

- **No comments.** Use a clear name instead. If a warning is needed, add it to
  [Things to know](#things-to-know). The only exception is a tool instruction such as `eslint-disable`.
- **Functions** are arrow functions in a constant*. Exports are named. Only Next.js files use a default export.
- **Props** are an `interface` called `<Component>Props`, right above the component.
- **Names.** Files are `kebab-case`. Fixed values are `UPPER_CASE`. Functions start with a verb: `get`,
  `format`, `make` for routes, `to` for conversions, `check` for yes or no answers (`checkIsWorthIndexing`).
  Yes or no values start with `is`, `has` or `should`. Hooks start with `use`.
- **Paths** come from `ROUTES` or `utils/routes.ts`*.
- **Environment variables** are read only in `constants/env.ts`*.
- **Queries** are only in `repositories`*. A server action may call a repository itself when there is nothing to decide.
- **Classes** that switch on and off use `cn("base", { "extra": isOn })`.
- **No nested ternaries***. Use a lookup object or a small function.
- **Start local.** Keep a helper or constant in the file that uses it. Move it to a shared folder when a second
  file needs it. Do not leave a re-export behind.
- **Hooks.** When a component has more than a little state, move the logic to `hooks/use-<name>.ts`.
- **Types** come from the Zod schema or the constant where possible. Avoid `any` and `as`.
- **Errors.** Check data where it enters, in server actions and services, and trust it after that.
- **Tests** sit next to the code as `*.test.mjs` and run in plain Node. A file with a test may import from `@/`
  only for types. Test what comes out, not how it is done.

## Design

Simple and calm. White pages, one navy colour, clear prices, large photos.

- **Colours** are tokens in `app/globals.css`. Use `primary` for the main action, `sale` only for discounts,
  `stock` only for "In stock", `destructive` only for deleting and errors, `muted` for quiet blocks and
  `muted-foreground` for second-level text. No colour codes in components.
- **Font** is Metropolis. Page titles are `text-3xl sm:text-4xl`, section titles `text-2xl sm:text-3xl`, small
  titles `text-xl`. Admin titles are `text-2xl`.
- **Width** comes from `page-container`. Space between sections is `mt-16`, or `space-y-16 lg:space-y-20` on
  the homepage.
- **Buttons** use `Button`. `size="xl"` for the main action on shop pages, `lg` for forms, the default for
  headers. One filled button per block, the rest `outline` or `ghost`.
- **Corners** are `rounded-xl` for cards and photos, `rounded-2xl` for large blocks.
- **Photos** sit on `bg-muted` with `mix-blend-multiply`, so white backgrounds disappear.
- **Phones first.** Main actions are 48px high and nothing you tap is under 36px. Nothing scrolls sideways, not even
  at 320px.
- **Accessibility.** One `h1` per page, a label on every field, `aria-hidden` on decorative icons, `alt` on
  photos, visible focus.
- **Avoid** gradients, badges other than stock and discount, animation, icon rows and extra sections. If in
  doubt, leave it out. On a card, only "Out of stock" gets a badge.

### Words

Short, plain sentences that a shop customer would use. No sales talk. Prices are `PKR 24,500`, from
`formatPrice`. The shop delivers all over Pakistan, so mention Lahore only for the address, repairs and
visits. In the admin panel, name things by what the owner sees, such as "On website", not "is_active".

## How to

- **Add a page:** add the path to `ROUTES`, build it with `getPageMetadata`, `Breadcrumbs` and `page-container`,
  then add it to `app/sitemap.ts`, `app/llms.txt/route.ts` and a menu in `constants/navigation.ts`.
- **Add a collection page:** add an entry to `COLLECTIONS`. The page, menu, sitemap and links follow. Google is
  asked to skip it until it has 2 products.
- **Add a brand:** add it to `BRANDS`, and its logo to `BRAND_LOGOS`.
- **Add a product detail:** change `schemas/tables.ts` and run `npm run db:generate`, then change
  `schemas/product.ts`, `utils/product-form.ts`, the form, and `product-specs.tsx`.
- **Add an admin action:** write it in `app/admin/actions.ts` inside `runAsAdmin`, and call it with
  `useAdminAction`.
- **Add a component, hook or helper:** add it to the map above. A test fails if it is missing.

## Things to know

- Every admin page reads through `services/admin-catalog.ts`, which checks for an admin. The check in the layout is
  not enough, because Next.js also sends the page. Every change goes through `runAsAdmin`.
- New migrations run when the app opens the database. Commit the new `migrations` folder with the change.
- Drizzle is a release candidate, because only that version works with the SQLite inside Node.js. Keep its version exact.
- `getDatabase` calls `connection()`, so pages with products are made on each visit. The build has no database.
- cPanel can run more than one Node process. Keep nothing in memory that they must share.
- The web server shows `/photos` from its own folder. `npm start` shows only photos that were there when it started.
- On cPanel the web server also sends `/_next/static`, `/images` and `/svg`. Through Node.js they take seconds.
- A session remembers the password hash it started with, so a new password signs that admin out everywhere.
- After a lost connection nobody knows if the change was saved. The message must not say that nothing was saved.
- The description editor reads its text only once. To clear it, give it a new `key`.
- When an offer is switched off, the form saves the old hidden values, not the ones being typed.
- Product addresses end in a short id. A changed name redirects to the new address, so keep the id.
- Products without a price get no Product JSON-LD, because Google reports it as an error.
- Toner is linked to printers by model numbers such as `CE285A` in the name and description.
- `images.unoptimized` in `next.config.ts` stays on. Resizing photos would slow the site down on cPanel.
- File paths read in `utils/share-image.tsx` are written out in full, so only those files ship with the function.
- Google Analytics and indexing are on only when `NEXT_PUBLIC_ENVIRONMENT` is `Production`.

## Review checklist

- Does it do what was asked, and nothing else?
- Is there already a component, hook or helper for this?
- Do sold out products, products without a price, products without a photo and empty lists still work?
- Does every server action go through `runAsAdmin` and check its input with a schema?
- Do titles, descriptions, canonical addresses, the sitemap and JSON-LD still match the page?
- Can a word, class, option or file be removed?
- Is the map in this file still right?

## Git

- Work on a branch and open a pull request into `dev`, the test site. `main` is the live site.
- A release is a pull request from `dev` to `main`, then a version tag with short notes.
- Commit messages say what changed in plain words. Do not add AI co-authors or "generated with" lines to
  commits, pull requests or releases.
- This repository is public. Keep keys, personal details and security problems out of it.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

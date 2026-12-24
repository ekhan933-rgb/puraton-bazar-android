# Project memory

## Product intent & audience

- Classifieds marketplace **"পুরাতন বাজার"** modeled on bikroy.com (user wants "everything bikroy.com has"); pivoted from a personal website.
- Audience: Bengali-speaking users in Bangladesh buying/selling used and general goods; all site content and UI in **Bengali (বাংলা)**.
- Published on the **free plan** (`*.bolt.host` subdomain); custom domain would require upgrade — not planned.

## Brand personality & voice

- Name "পুরাতন বাজার" (Old Market) suggests a local, familiar, bazaar-like feel.
- **Green-and-golden Bangladeshi theme**; Bengali UI copy and site name throughout.

## Visual design & UX direction

- Home: site name, category grid (মোবাইল, গাড়ি, বাইক, রিয়েল এস্টেট, ইলেকট্রনিকস, ফার্নিচার), recent listings.
- Listings page: Bengali search, division + category filters, price sorting, category chips.
- Detail page: image gallery, description, price with "আলোচনা-সম্ভব" (negotiable) badge, seller name, "ফোন নম্বর দেখুন" reveal button, share link.
- Ad cards navigate on click; favorites via heart icon with counter in menu.
- Empty states matter: site now starts fully empty, so blank home/listing views must look intentional (e.g. friendly "no ads yet" prompt to post the first ad).

## Decisions, constraints & rationale

- Stack: Vite + React with Tailwind, lucide-react icons, `@/` alias; no extra UI packages (per `.bolt/prompt`).
- Data in **Supabase** (tables: categories, divisions, ads).
- **No demo/seed data policy**: user explicitly wants no demo files or sample ads — database was cleaned of the 9 sample ads (categories kept, as they are real structure). Never re-seed demo content.
- **No login for posting ads** in v1 — free posting form with title, category, price, division, area, image link, name, phone number.
- Free-plan constraint: "Made in Bolt" badge present; design accommodates it.
- Any seller phone numbers / future auth credentials must come from secure storage — never hardcode or store them in memory or code.

## Open questions & assumptions

- Requested-but-unbuilt features to confirm priority: direct image upload, user login/accounts, ad edit/delete, buyer-seller chat, premium ads.
- Assumption: single national site (no city-specific subdomains) — confirm.
- No admin moderation flow yet — how to handle spam/removed listings?
- Monetization (featured/paid ads) not requested yet; revisit if user asks.
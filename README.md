# UDEC Marketing Dashboard

Marketing information management dashboard for UDEC's phone sales team. The app is built with Next.js 15, TypeScript, Tailwind CSS v4, and shadcn/ui. It is frontend-only and will simulate data via server actions and Faker.js.

## Tech stack
- Next.js App Router with Turbopack for dev/build
- TypeScript
- Tailwind CSS v4 + tw-animate-css
- shadcn/ui component library (slate theme)

## Getting started
Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 to view the app. Update files under `src/app` to modify routes and layouts. UI primitives will live in `src/components/ui` after adding them with the shadcn CLI (`npx shadcn@latest add <component>`).

The app boots into a protected dashboard layout. Use the demo account (`demo@udec.com` / `password123`) or sign up via the mocked register flow to create a session.

## Next steps
- Add route-level analytics like campaign detail drill-downs and team notes
- Wire filters to URL search params for shareable scoped dashboards
- Integrate charts for the campaign, lead, and inventory pages to complement the tabular views

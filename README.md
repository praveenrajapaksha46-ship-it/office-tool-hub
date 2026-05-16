# Office Tool Hub

A full offline-first Next.js office productivity suite with 100+ real working tools, local browser processing, PWA support, favorites, recent tools, dashboard search, admin/profile/settings/pricing pages, and monetization-ready UI surfaces.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Framer Motion
- shadcn-style reusable UI primitives
- Lucide React icons
- pdf-lib, jsPDF, JSZip, QRCode, JsBarcode, html2canvas
- LocalStorage and browser APIs

## Folder Structure

```txt
app/
  admin/
  categories/
  pricing/
  profile/
  settings/
  tools/
    [slug]/
  globals.css
  layout.tsx
  page.tsx
components/
  layout/
  providers/
  tools/
  ui/
hooks/
lib/
public/
```

## Tool Coverage

The catalog currently includes 122 tools. All catalog entries route to working local browser tools. PDF rendering uses `pdfjs-dist`; PDF locking uses password-derived AES-GCM encryption; records are saved in IndexedDB with LocalStorage fallback.

Functional groups include PDF editing, document utilities, calculators, image canvas tools, productivity apps, file inspection, developer formatters, business trackers, browser device utilities, and extra workspace managers.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run start
```

## Vercel Deployment

1. Push this folder to a Git repository.
2. Import the repository in Vercel.
3. Keep the framework preset as `Next.js`.
4. Use `npm run build` as the build command.
5. Deploy. No paid API keys or environment secrets are required.

## Offline/PWA Notes

The app includes `public/manifest.json` and `public/service-worker.js`. The service worker caches app routes and static assets in production. Most tools work offline because processing happens in the browser with local files and LocalStorage.

## Future Upgrade Ideas

- Add WASM-backed PDF rasterization for full PDF to JPG export.
- Add open-source client-side PDF encryption/decryption adapters.
- Add IndexedDB for larger offline workspaces.
- Add import/export bundles for complete workspace migration.
- Add user-owned sync via a self-hosted backend.
- Add more advanced spreadsheet-style grids and charts.

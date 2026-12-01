# Auralis frontend

React + TypeScript (Vite), Tailwind CSS, React Router, Vitest.

```
cd frontend
npm install
copy .env.example .env   # optional; defaults to http://localhost:8000/api
npm run dev              # http://localhost:5173
npm run lint
npm test -- --run
npm run coverage
npm run build
```

Layout:

- `src/api/client.ts`: shared fetch wrapper (throws `ApiError`). Each module adds its
  endpoints in its own file: `glucose.ts`, `trends.ts`, `meals.ts`, `reports.ts`.
- `src/lib/`: pure logic, unit tested.
- `src/components/ui/`: shared Button, Card, Input, Select, Badge.
- `src/pages/`: one page per module; each member edits only their own page.

# Leak Alerts (TypeScript)

**Requires / Nécessite:** Node.js 22+

```bash
npm install
npm test
```

The service lives in / Le service vit dans `src/leakAlerts.ts`. Tests: `test/leakAlerts.test.ts` (Vitest).

| Java | TypeScript |
|------|------------|
| `alertsFor` (blocking, `Thread.sleep`) | `alertsFor` (async, `await sleep`) |
| `Pager.send` | `Pager.send`, returns a `Promise` / renvoie une `Promise` |
| `Clock` (solution) | `Clock = () => Date` (solution) |

# Choix métier

- Toutes les mesures arrivent en même temps
- Une seule alerte par zone et par elfe doit etre envoyé
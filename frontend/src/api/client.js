import * as mock from './mock.js';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

// POST /api/generate : { context, diagrams: [...] } -> [{ type, plantuml, explanation, svg, status, error }]
export async function generate(context, types) {
  if (USE_MOCK) return mock.generate(context, types);

  const res = await fetch(`${BASE}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ context, diagrams: types }),
  });
  if (!res.ok) throw new Error(`Le serveur a répondu avec l'erreur ${res.status}.`);
  return res.json();
}

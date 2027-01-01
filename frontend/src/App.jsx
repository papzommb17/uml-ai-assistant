import { useState } from 'react';
import { generate } from './api/client.js';
import ContextForm, { TYPES } from './components/ContextForm.jsx';
import Results from './components/Results.jsx';

export default function App() {
  const [context, setContext] = useState('');
  const [types, setTypes] = useState(['class']);
  const [results, setResults] = useState({});
  const [active, setActive] = useState(null);

  const busy = Object.values(results).some((r) => r.status === 'loading');
  const isDesktop = Boolean(window.desktop?.isDesktop);

  // Lance la génération pour une liste de types ; chaque type garde son propre état.
  async function run(list) {
    setResults((r) => ({
      ...r,
      ...Object.fromEntries(list.map((t) => [t, { status: 'loading' }])),
    }));
    try {
      const items = await generate(context, list);
      setResults((r) => {
        const next = { ...r };
        for (const t of list) {
          const item = items.find((i) => i.type === t);
          next[t] = item ?? { status: 'error', error: 'Aucune réponse pour ce diagramme.' };
        }
        return next;
      });
    } catch (e) {
      setResults((r) => ({
        ...r,
        ...Object.fromEntries(list.map((t) => [t, { status: 'error', error: e.message }])),
      }));
    }
  }

  const onGenerate = () => {
    const ordered = TYPES.map((t) => t.id).filter((id) => types.includes(id));
    setResults({});
    setActive(ordered[0]);
    run(ordered);
  };

  return (
    <div className="app">
      <header className="top">
        <h1>Assistant UML</h1>
        <span className="badge">{isDesktop ? 'Application desktop' : 'Version web'}</span>
      </header>
      <main className="layout">
        <ContextForm
          context={context}
          setContext={setContext}
          types={types}
          setTypes={setTypes}
          onGenerate={onGenerate}
          busy={busy}
        />
        <Results results={results} active={active} setActive={setActive} onRetry={(t) => run([t])} />
      </main>
    </div>
  );
}

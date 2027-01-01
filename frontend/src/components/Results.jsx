import { TYPES } from './ContextForm.jsx';

const label = (id) => TYPES.find((t) => t.id === id)?.label ?? id;
// Image SVG en data-URI : les scripts éventuels du SVG ne s'exécutent pas dans un <img>.
const svgSrc = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export default function Results({ results, active, setActive, onRetry }) {
  const ids = TYPES.map((t) => t.id).filter((id) => results[id]);

  if (ids.length === 0) {
    return (
      <section className="panel canvas-wrap">
        <div className="canvas empty">
          <p>Vos diagrammes apparaîtront ici.</p>
          <p className="hint">Décrivez votre système, choisissez les diagrammes, puis cliquez sur Générer.</p>
        </div>
      </section>
    );
  }

  const current = results[active] ?? results[ids[0]];
  const currentId = results[active] ? active : ids[0];

  return (
    <section className="panel canvas-wrap" aria-label="Résultats">
      <div role="tablist" className="tabs">
        {ids.map((id) => (
          <button
            key={id}
            role="tab"
            aria-selected={id === currentId}
            className={`tab ${results[id].status === 'error' ? 'tab-error' : ''}`}
            onClick={() => setActive(id)}
          >
            {label(id)}
            {results[id].status === 'loading' && <span className="dot" aria-label="en cours" />}
            {results[id].status === 'error' && <span aria-label="en erreur"> !</span>}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="canvas">
        {current.status === 'loading' && <p className="state">Génération du diagramme…</p>}

        {current.status === 'error' && (
          <div className="state error" role="alert">
            <p>{current.error || 'Une erreur est survenue.'}</p>
            <button className="primary" onClick={() => onRetry(currentId)}>Réessayer</button>
          </div>
        )}

        {current.status === 'ok' && (
          <img src={svgSrc(current.svg)} alt={`Diagramme ${label(currentId)}`} className="diagram" />
        )}
      </div>

      {current.status === 'ok' && (
        <div className="explanation">
          <h3>Explication</h3>
          <p>{current.explanation}</p>
        </div>
      )}
    </section>
  );
}

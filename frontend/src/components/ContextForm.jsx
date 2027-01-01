export const MIN_CHARS = 20;
export const MAX_CHARS = 5000;

export const TYPES = [
  { id: 'usecase', label: "Cas d'utilisation" },
  { id: 'class', label: 'Classes' },
  { id: 'sequence', label: 'Séquence' },
];

export default function ContextForm({ context, setContext, types, setTypes, onGenerate, busy }) {
  const all = types.length === TYPES.length;
  const tooShort = context.trim().length < MIN_CHARS;
  const toggle = (id) =>
    setTypes(types.includes(id) ? types.filter((t) => t !== id) : [...types, id]);
  const canSubmit = !busy && !tooShort && types.length > 0;

  return (
    <section className="panel" aria-labelledby="ctx-title">
      <h2 id="ctx-title">Décrivez votre système</h2>
      <textarea
        value={context}
        onChange={(e) => setContext(e.target.value.slice(0, MAX_CHARS))}
        placeholder="Ex. : Une boutique en ligne où les clients passent des commandes et paient par carte."
        rows={10}
      />
      <p className="counter" aria-live="polite">
        {context.length} / {MAX_CHARS} caractères
        {context.length > 0 && tooShort && ` — il en faut au moins ${MIN_CHARS}`}
      </p>

      <fieldset>
        <legend>Diagrammes à générer</legend>
        {TYPES.map((t) => (
          <label key={t.id} className="check">
            <input type="checkbox" checked={types.includes(t.id)} onChange={() => toggle(t.id)} />
            {t.label}
          </label>
        ))}
        <button
          type="button"
          className="link"
          onClick={() => setTypes(all ? [] : TYPES.map((t) => t.id))}
        >
          {all ? 'Tout décocher' : 'Les trois'}
        </button>
      </fieldset>

      <button className="primary" onClick={onGenerate} disabled={!canSubmit}>
        {busy ? 'Génération en cours…' : 'Générer'}
      </button>
      {types.length === 0 && <p className="hint">Choisissez au moins un diagramme.</p>}
    </section>
  );
}

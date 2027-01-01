// Fausses réponses (Étape 2) : permet de développer l'interface sans backend.
// Le format respecte le contrat : { type, plantuml, explanation, svg, status, error }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const SAMPLES = {
  usecase: {
    plantuml: '@startuml\nactor Client\nClient --> (Passer commande)\n@enduml',
    explanation:
      "Ce diagramme montre ce que le client peut faire avec le système. Ici, il peut passer une commande.",
    boxes: ['Client', 'Passer commande'],
  },
  class: {
    plantuml:
      '@startuml\nclass Client\nclass Commande\nClient "1" -- "0..*" Commande\n@enduml',
    explanation:
      "Un client peut passer plusieurs commandes (de zéro à plusieurs), et chaque commande appartient à un seul client.",
    boxes: ['Client', 'Commande'],
  },
  sequence: {
    plantuml:
      '@startuml\nClient -> Système : passerCommande()\nSystème --> Client : confirmation\n@enduml',
    explanation:
      "Le client envoie sa commande au système, qui lui répond avec une confirmation.",
    boxes: ['Client', 'Système'],
  },
};

function fakeSvg(boxes) {
  const rects = boxes
    .map(
      (b, i) => `<rect x="${40 + i * 220}" y="60" width="180" height="70" rx="4" fill="#fff" stroke="#14213d" stroke-width="2"/>
<text x="${130 + i * 220}" y="102" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#14213d">${b}</text>`
    )
    .join('');
  const w = 80 + boxes.length * 220;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="190" viewBox="0 0 ${w} 190">${rects}<line x1="220" y1="95" x2="260" y2="95" stroke="#14213d" stroke-width="2"/></svg>`;
}

// Pour montrer l'état d'erreur (F5.4), la séquence échoue à la première tentative.
let sequenceFailedOnce = false;

export async function generate(context, types) {
  await wait(900 + Math.random() * 900);
  return types.map((type) => {
    if (type === 'sequence' && !sequenceFailedOnce) {
      sequenceFailedOnce = true;
      return {
        type,
        status: 'error',
        error: "Le code PlantUML produit par l'IA est invalide (3 essais).",
        plantuml: '',
        explanation: '',
        svg: '',
      };
    }
    const s = SAMPLES[type];
    return {
      type,
      status: 'ok',
      plantuml: s.plantuml,
      explanation: s.explanation,
      svg: fakeSvg(s.boxes),
      error: null,
    };
  });
}

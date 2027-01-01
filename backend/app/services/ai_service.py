"""Service IA : genere un diagramme PlantUML et son explication.

Version simplifiee (faux resultat fixe) pour debloquer le backend.
Elle sera remplacee par le vrai appel a l'IA.
"""


def generate_diagram(diagram_type: str, context: str) -> dict:
    """Renvoie un diagramme fictif, quel que soit le contexte."""
    return {
        "plantuml": "@startuml\nclass Exemple {\n  - nom: String\n}\n@enduml",
        "explanation": "Faux resultat fixe pour tester l'integration.",
        "hypotheses": [],
    }
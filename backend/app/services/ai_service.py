"""Service IA : genere un diagramme PlantUML et son explication.

Etape 2 (Elaboration) : seul le diagramme de classes est pris en charge.
"""
import json
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import errors, types

load_dotenv()

PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"
TIMEOUT_SECONDS = 30
MAX_ATTEMPTS = 3
REQUIRED_FIELDS = ("plantuml", "explanation", "hypotheses")


class AIServiceError(Exception):
    """Erreur lors de la generation d'un diagramme par l'IA."""


def _load_prompt(diagram_type: str) -> str:
    path = PROMPTS_DIR / f"{diagram_type}.txt"
    if not path.is_file():
        raise AIServiceError(f"Type de diagramme non pris en charge : {diagram_type}")
    return path.read_text(encoding="utf-8-sig")


def _call_model(system_prompt: str, context: str) -> str:
    """Appelle l'IA avec un delai maximal et jusqu'a 3 essais."""
    client = genai.Client(
        api_key=os.getenv("GEMINI_API_KEY"),
        http_options=types.HttpOptions(timeout=TIMEOUT_SECONDS * 1000),
    )
    last_error = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            response = client.models.generate_content(
                model=os.getenv("GEMINI_MODEL"),
                contents=context,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    max_output_tokens=4000,
                ),
            )
            return response.text
        except errors.ClientError as exc:
            # Erreur de notre cote (cle, modele...) : inutile de reessayer,
            # sauf si le quota est depasse (429).
            if exc.code != 429:
                raise AIServiceError(f"Requete refusee par l'IA : {exc}") from exc
            last_error = exc
        except Exception as exc:  # reseau, delai depasse, erreur serveur
            last_error = exc
        if attempt < MAX_ATTEMPTS:
            time.sleep(2 * attempt)
    raise AIServiceError(
        f"L'IA n'a pas repondu apres {MAX_ATTEMPTS} essais : {last_error}"
    )


def _parse_response(text: str) -> dict:
    """Verifie que la reponse est un JSON avec les trois champs attendus."""
    try:
        data = json.loads(text)
    except (TypeError, json.JSONDecodeError) as exc:
        raise AIServiceError("Reponse de l'IA illisible (JSON invalide)") from exc
    if not isinstance(data, dict):
        raise AIServiceError("Reponse de l'IA inattendue (objet JSON attendu)")
    missing = [f for f in REQUIRED_FIELDS if f not in data]
    if missing:
        raise AIServiceError("Champs manquants : " + ", ".join(missing))
    return {f: data[f] for f in REQUIRED_FIELDS}


def generate_diagram(diagram_type: str, context: str) -> dict:
    """Renvoie {plantuml, explanation, hypotheses} pour un contexte donne."""
    prompt = _load_prompt(diagram_type)
    return _parse_response(_call_model(prompt, context))
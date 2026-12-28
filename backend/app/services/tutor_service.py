"""Server-side Gemini tutor services for /tutor/ask (v1.0) and /api/tutor (Lab 1)."""

from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Mapping

from pydantic import TypeAdapter, ValidationError

from backend.app.models.simulation import SimulationResult
from backend.app.services.simulation_service import failure_response

_RESULT_ADAPTER = TypeAdapter(SimulationResult)
_REPO_ROOT = Path(__file__).resolve().parents[3]
_SHEETS_DIR = _REPO_ROOT / "bibliotheque" / "fiches_scientifiques"
_KNOWN_SHEET_FILES = (
    "beam_ss_point_centre.md",
    "beam_ss_uniform_load.md",
    "beam_cantilever_point_end.md",
    "beam_cantilever_uniform_load.md",
)


class TutorUnavailableError(Exception):
    """Raised when GEMINI_API_KEY is unset or the upstream LLM provider fails."""


def load_scientific_sheets() -> list[dict[str, Any]]:
    sheets: list[dict[str, Any]] = []
    for name in _KNOWN_SHEET_FILES:
        path = _SHEETS_DIR / name
        if not path.is_file():
            continue
        raw = path.read_text(encoding="utf-8")
        id_match = re.search(r"^document_id:\s*(\S+)", raw, re.MULTILINE)
        doc_id = id_match.group(1) if id_match else path.stem
        anchors = re.findall(r"^##\s+([a-z0-9_]+)\s+[—-]", raw, re.MULTILINE)
        sheets.append(
            {
                "document_id": doc_id,
                "anchors": anchors or ["model", "reactions", "internal_forces", "deflection"],
                "content": raw[:2600],
            }
        )
    return sheets


def is_tutor_configured() -> bool:
    return bool(os.environ.get("GEMINI_API_KEY", "").strip())


def _call_gemini_json(system_instruction: str, contents: list[dict[str, Any]], timeout_s: float = 25.0) -> dict[str, Any]:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise TutorUnavailableError(
            "GEMINI_API_KEY is not configured on the server. Add it to your environment to enable the AI Tutor."
        )

    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.2,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout_s) as resp:
            raw = resp.read().decode("utf-8")
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        raise TutorUnavailableError(f"Language model provider unavailable: {exc}") from exc

    try:
        data = json.loads(raw)
        text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
        return json.loads(text)
    except (KeyError, IndexError, TypeError, json.JSONDecodeError) as exc:
        raise TutorUnavailableError("Invalid or empty response received from language model provider.") from exc


def handle_contract_tutor_ask(raw_body: Any) -> tuple[int, dict[str, Any]]:
    if not isinstance(raw_body, Mapping):
        return 422, failure_response("tutor-request", "INVALID_REQUEST", "Body must be a JSON object.")

    question = raw_body.get("question")
    if not isinstance(question, str) or not question.strip():
        return 422, failure_response(
            "tutor-request",
            "INVALID_REQUEST",
            "question is required and must be a non-empty string.",
            field="question",
        )
    if len(question) > 2000:
        return 422, failure_response(
            "tutor-request",
            "INVALID_REQUEST",
            "question exceeds maximum length of 2000 characters.",
            field="question",
            constraint="maxLength: 2000",
        )

    raw_result = raw_body.get("result")
    try:
        validated_result = _RESULT_ADAPTER.validate_python(raw_result)
    except ValidationError as exc:
        return 422, failure_response(
            "tutor-request",
            "INVALID_REQUEST",
            f"result is not a conforming SimulationResult v1.0: {exc.errors()[0].get('msg', 'invalid')}",
            field="result",
        )

    sheets = load_scientific_sheets()
    allowed_citations = [f"{s['document_id']}#{anchor}" for s in sheets for anchor in s["anchors"]]
    result_dump = validated_result.model_dump(mode="json", exclude_none=True)
    if result_dump.get("status") == "ok":
        result_summary = json.dumps(
            {
                "status": "ok",
                "simulation_id": result_dump["simulation_id"],
                "model": result_dump["model"],
                "units": result_dump["units"],
                "reactions": result_dump["reactions"],
                "extrema": result_dump["extrema"],
                "validation": result_dump["validation"],
                "warnings": result_dump["warnings"],
            },
            ensure_ascii=False,
        )
    else:
        result_summary = json.dumps(result_dump, ensure_ascii=False)

    system_instruction = "\n".join(
        [
            "Tu es le tuteur scientifique de StructuraLab (contrat API v1.0).",
            "Règles impératives :",
            "- Ne recalcule JAMAIS de valeurs numériques : lis exclusivement celles présentes dans SimulationResult.",
            "- Si une valeur est absente du JSON fourni, déclare-la absente.",
            "- Si result.status == 'error', explique l'erreur métier sans inventer de résultat numérique.",
            '- Réponds en français clair en JSON strict : {"answer": string, "citations": string[]}.',
            f"- Choisis les citations uniquement parmi : {', '.join(allowed_citations)}.",
            "",
            "=== SIMULATION RESULT ===",
            result_summary,
            "",
            "=== FICHES SCIENTIFIQUES ===",
            "\n---\n".join(f"[{s['document_id']}]\n{s['content']}" for s in sheets),
        ]
    )

    try:
        parsed = _call_gemini_json(
            system_instruction,
            [{"role": "user", "parts": [{"text": question.strip()}]}],
        )
    except TutorUnavailableError as exc:
        return 503, {"error": str(exc)}

    valid_set = set(allowed_citations)
    raw_cites = parsed.get("citations") if isinstance(parsed.get("citations"), list) else []
    citations = [c for c in raw_cites if isinstance(c, str) and c in valid_set]
    return 200, {"answer": str(parsed.get("answer") or ""), "citations": citations}


def handle_lab1_tutor_request(raw_body: Any) -> tuple[int, dict[str, Any]]:
    if not isinstance(raw_body, Mapping):
        return 400, {"error": "Request body must be a JSON object."}
    question = raw_body.get("question")
    if not isinstance(question, str) or not question.strip():
        return 400, {"error": "Please provide a question for the AI Scientific Tutor."}
    if len(question) > 4000:
        return 400, {"error": "Question exceeds maximum allowed length (4000 characters)."}

    cited = raw_body.get("citedDocument")
    cited_excerpt = ""
    if isinstance(cited, Mapping):
        parts = [
            str(cited.get("code") or ""),
            str(cited.get("title") or ""),
            str(cited.get("excerpt") or ""),
            str(cited.get("previewSection") or ""),
            f"Formula: {cited['equationFormula']}" if cited.get("equationFormula") else "",
        ]
        cited_excerpt = " — ".join(p for p in parts if p)

    context_summary = raw_body.get("contextSummary")
    system_instruction = "\n".join(
        [
            "You are the AI Scientific Tutor inside StructuraLab.",
            "Your role is strictly pedagogical interpretation — NEVER claim to replace the deterministic FEA solver.",
            "Cite numerical values from the client-provided solver context below (unverified client input; never invent others).",
            'Format JSON: {"explanation": string, "equations": [{"label": string, "formula": string, "value": string}], "hints": [string], "citations": [string]}.',
            "",
            "=== CLIENT-SUPPLIED SOLVER CONTEXT (NOT recomputed or verified by the server) ===",
            context_summary if isinstance(context_summary, str) and context_summary.strip() else "No active solver context provided.",
            f"\n=== ATTACHED LIBRARY REFERENCE ===\n{cited_excerpt}" if cited_excerpt else "",
        ]
    )

    contents: list[dict[str, Any]] = []
    history = raw_body.get("history")
    if isinstance(history, list):
        for item in history[-6:]:
            if isinstance(item, Mapping) and isinstance(item.get("text"), str):
                role_label = "Student" if item.get("role") == "user" else "Prior Tutor Summary"
                contents.append({"role": "user", "parts": [{"text": f"{role_label}: {item['text'][:1500]}"}]})
    contents.append({"role": "user", "parts": [{"text": question.strip()}]})

    try:
        parsed = _call_gemini_json(system_instruction, contents)
    except TutorUnavailableError as exc:
        return 503, {"error": str(exc)}

    raw_cites = parsed.get("citations") if isinstance(parsed.get("citations"), list) else []
    cited_code = str(cited.get("code") or "") if isinstance(cited, Mapping) else ""
    cited_title = str(cited.get("title") or "") if isinstance(cited, Mapping) else ""
    citations: list[str] = []
    for c in raw_cites[:4]:
        if not isinstance(c, str):
            continue
        if cited_code and (cited_code in c or (cited_title and cited_title in c)):
            citations.append(c)
        else:
            citations.append(f"{c} [non vérifiée — hors sources jointes]")
    return 200, {
        "explanation": str(parsed.get("explanation") or ""),
        "equations": list(parsed.get("equations") or [])[:4] if isinstance(parsed.get("equations"), list) else [],
        "hints": list(parsed.get("hints") or [])[:3] if isinstance(parsed.get("hints"), list) else [],
        "citations": citations,
    }

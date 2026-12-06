"""Adapter from the Groq SDK to the ExplanationGenerator interface (Adapter pattern).

Only this module knows the Groq SDK. Groq exceptions are translated into
ExplanationError, so no vendor exception crosses the module boundary.
"""

import re
from typing import Any

import groq

from app.core.config import Settings
from app.core.exceptions import ExplanationError
from app.domain.lab_reports import REFERENCE_RANGES, ExplanationGenerator, LabValue

SYSTEM_PROMPT = (
    "You explain lab results to a patient with diabetes in plain, friendly language. "
    "For each value say what the test measures and what the result means. Do not "
    "diagnose and do not suggest medicines. Keep it under 150 words and end by "
    "advising the patient to discuss the results with their doctor. "
    "Answer in plain text without Markdown: no asterisks, underscores, headings or "
    "bullet symbols. Separate the values with blank lines."
)
TEMPERATURE = 0.2
# Reasoning models (e.g. openai/gpt-oss-*) spend hidden reasoning tokens from this
# same budget, so 400 cut answers off mid-sentence (DF-SYS-03).
MAX_TOKENS = 1024
MAX_RETRIES = 1
CUT_OFF_MESSAGE = "LLM answer was cut off (token limit)."
# gpt-oss models reason before answering. Measured on 6 Dec 2026 with 12 calls at 1024
# tokens: default effort cut off 4 of 6 answers; "low" completed 6 of 6 in about 215
# tokens (DF-SYS-04). Other models do not get the parameter.
GPT_OSS_PREFIX = "openai/gpt-oss"
GPT_OSS_REASONING_EFFORT = "low"

# Markdown the model may still send (DF-SYS-02). Emphasis markers must touch the
# word they wrap, so "2*3" and snake_case words are left alone.
_BOLD = re.compile(r"(\*\*|__)(?=\S)(.+?)(?<=\S)\1")
_ITALIC = re.compile(r"(?<![\w*])([*_])(?=\S)(.+?)(?<=\S)\1(?![\w*])")
_LEFTOVER_BOLD = re.compile(r"\*\*|__")
_LINE_PREFIX = re.compile(r"^[ \t]*(?:#{1,6}(?=\s|$)|[-*](?=\s))[ \t]*")


def to_plain_text(text: str) -> str:
    """Remove Markdown emphasis, headings and bullets; keep words, numbers and blank lines."""
    lines = []
    for line in text.split("\n"):
        line = _LINE_PREFIX.sub("", line)
        line = _LEFTOVER_BOLD.sub("", _BOLD.sub(r"\2", line))
        lines.append(_ITALIC.sub(r"\2", line))
    return "\n".join(lines)


def build_user_prompt(values: list[LabValue]) -> str:
    """Describe the detected values only.

    The raw report text is never sent, because it contains the patient's
    name and other personal details.
    """
    if not values:
        return "No supported lab values were found in the report."
    lines = []
    for value in values:
        reference = REFERENCE_RANGES[value.test_name]
        status = "normal" if value.is_normal else "out of range"
        lines.append(f"- {reference.display_name}: {value.value:g} {value.unit} "
                     f"(normal range {reference.describe()}, {status})")
    return "Lab results:\n" + "\n".join(lines)


class GroqExplanationAdapter(ExplanationGenerator):
    """Explains lab values using a Groq-hosted LLM."""

    source = "llm"

    def __init__(self, client: Any, model: str) -> None:
        self._client = client
        self._model = model

    @classmethod
    def from_settings(cls, settings: Settings) -> "GroqExplanationAdapter":
        """Create the adapter with a real Groq client (no network call happens here)."""
        client = groq.Groq(api_key=settings.groq_api_key,
                           timeout=settings.llm_timeout_seconds,
                           max_retries=MAX_RETRIES)
        return cls(client, settings.groq_model)

    @property
    def model(self) -> str:
        """Name of the Groq model used."""
        return self._model

    def explain(self, values: list[LabValue], report_text: str) -> str:
        """Ask the LLM for an explanation; raise ExplanationError on any API problem."""
        extra: dict[str, str] = {}
        if self._model.startswith(GPT_OSS_PREFIX):
            extra["reasoning_effort"] = GPT_OSS_REASONING_EFFORT
        try:
            completion = self._client.chat.completions.create(
                model=self._model,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": build_user_prompt(values)},
                ],
                temperature=TEMPERATURE,
                max_tokens=MAX_TOKENS,
                **extra,
            )
        except groq.APIError as exc:
            raise ExplanationError(
                f"LLM request failed ({type(exc).__name__})."
            ) from exc

        choices = getattr(completion, "choices", None) or []
        if choices and getattr(choices[0], "finish_reason", None) == "length":
            raise ExplanationError(CUT_OFF_MESSAGE)
        content = to_plain_text(choices[0].message.content or "").strip() if choices else ""
        if not content:
            raise ExplanationError("LLM returned an empty explanation.")
        return content

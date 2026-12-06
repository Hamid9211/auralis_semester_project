"""The LLM explanation is returned as plain text without Markdown (DF-SYS-02).

The frontend shows the explanation as plain text, so Markdown markers from the
model appeared on screen as literal asterisks. The adapter asks for plain text
and strips the markers that the model may still send.
"""

from types import SimpleNamespace

import pytest

from app.core.exceptions import ExplanationError
from app.domain.lab_reports import HBA1C
from app.infrastructure.groq_adapter import GroqExplanationAdapter, to_plain_text
from app.services.lab_value_parser import LabValueParser

VALUES = [LabValueParser.classify(HBA1C, 6.8)]
SAMPLE = "**HbA1c 6.8 %** – This test shows your average blood-sugar level."
SAMPLE_PLAIN = "HbA1c 6.8 % – This test shows your average blood-sugar level."


class FakeCompletions:
    """Stands in for client.chat.completions; records the call it receives."""

    def __init__(self, content):
        self.content = content
        self.calls: list[dict] = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        message = SimpleNamespace(content=self.content)
        return SimpleNamespace(choices=[SimpleNamespace(message=message)])


def _adapter(completions: FakeCompletions) -> GroqExplanationAdapter:
    client = SimpleNamespace(chat=SimpleNamespace(completions=completions))
    return GroqExplanationAdapter(client, "test-model")


def test_bold_value_from_the_system_test_becomes_plain_text():
    assert to_plain_text(SAMPLE) == SAMPLE_PLAIN


@pytest.mark.parametrize(
    ("markdown", "plain"),
    [
        ("Your **HbA1c** is high.", "Your HbA1c is high."),
        ("Your __HbA1c__ is high.", "Your HbA1c is high."),
        ("This is *slightly* high.", "This is slightly high."),
        ("This is _slightly_ high.", "This is slightly high."),
    ],
)
def test_bold_and_italic_markers_are_removed(markdown, plain):
    assert to_plain_text(markdown) == plain


def test_heading_markers_are_removed():
    assert to_plain_text("# Your results\n## HbA1c\nIt is high.") == (
        "Your results\nHbA1c\nIt is high.")


def test_bullet_markers_are_removed():
    assert to_plain_text("- HbA1c is high.\n* LDL is high.") == "HbA1c is high.\nLDL is high."


@pytest.mark.parametrize(
    "text",
    [
        "Your HbA1c is slightly high.",
        "The result 2*3 is not emphasis.",
        "The field fasting_glucose_value stays as it is.",
        "The normal range is 4-5.6 %.",
        "HbA1c 6.8 % – above the normal range.",
        "First paragraph.\n\nSecond paragraph.",
    ],
)
def test_plain_text_is_unchanged(text):
    assert to_plain_text(text) == text


def test_explain_returns_the_explanation_without_markdown():
    completions = FakeCompletions(SAMPLE + "\n\n**Please** talk to your doctor.")
    result = _adapter(completions).explain(VALUES, "")
    assert "*" not in result
    assert result == SAMPLE_PLAIN + "\n\nPlease talk to your doctor."


def test_system_prompt_asks_for_plain_text_without_markdown():
    completions = FakeCompletions("ok")
    _adapter(completions).explain(VALUES, "")
    system = completions.calls[0]["messages"][0]
    assert system["role"] == "system"
    assert "plain text" in system["content"]
    assert "Markdown" in system["content"]


@pytest.mark.parametrize("content", ["** **", "__ __", "#", "- "])
def test_markers_only_reply_is_still_an_error(content):
    with pytest.raises(ExplanationError):
        _adapter(FakeCompletions(content)).explain(VALUES, "")

"""gpt-oss models are asked for low reasoning effort (DF-SYS-04).

At the default effort, openai/gpt-oss-20b spent the whole 1024-token budget on
hidden reasoning in 4 of 6 calls, so the answer was cut off and the template was
used. Other models do not get the parameter.
"""

from types import SimpleNamespace

import pytest

from app.domain.lab_reports import HBA1C
from app.infrastructure.groq_adapter import GroqExplanationAdapter
from app.services.lab_value_parser import LabValueParser

VALUES = [LabValueParser.classify(HBA1C, 6.8)]


class FakeCompletions:
    """Stands in for client.chat.completions; records the call it receives."""

    def __init__(self):
        self.calls: list[dict] = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        choice = SimpleNamespace(message=SimpleNamespace(content="Your HbA1c is high."),
                                 finish_reason="stop")
        return SimpleNamespace(choices=[choice])


def _request_for(model: str) -> dict:
    completions = FakeCompletions()
    client = SimpleNamespace(chat=SimpleNamespace(completions=completions))
    GroqExplanationAdapter(client, model).explain(VALUES, "")
    return completions.calls[0]


@pytest.mark.parametrize("model", ["openai/gpt-oss-20b", "openai/gpt-oss-120b"])
def test_gpt_oss_models_are_asked_for_low_reasoning_effort(model):
    assert _request_for(model)["reasoning_effort"] == "low"


@pytest.mark.parametrize("model", ["qwen/qwen3-32b", "llama-3.3-70b-versatile"])
def test_other_models_get_no_reasoning_effort_parameter(model):
    assert "reasoning_effort" not in _request_for(model)

"""Settings are read from the environment with safe defaults."""

import dataclasses
from pathlib import Path

import pytest

from app.core.config import Settings

ENV_VARS = ("DATABASE_URL", "GROQ_API_KEY", "GROQ_MODEL", "LLM_TIMEOUT_SECONDS",
            "MAX_UPLOAD_MB", "CORS_ORIGINS", "MAX_QUEUED_REPORTS")
# Groq shut down llama-3.1-8b-instant on 16 Aug 2026 and recommends this one (DF-SYS-04).
SERVED_GROQ_MODEL = "openai/gpt-oss-20b"
ENV_EXAMPLE = Path(__file__).resolve().parents[2] / ".env.example"


@pytest.fixture(name="clean_env")
def fixture_clean_env(monkeypatch):
    """Remove Auralis variables and stop a local .env file from leaking in."""
    for var in ENV_VARS:
        monkeypatch.delenv(var, raising=False)
    monkeypatch.setattr("app.core.config.load_dotenv", lambda: None)
    return monkeypatch


def test_defaults_when_environment_is_empty(clean_env):  # pylint: disable=unused-argument
    settings = Settings.from_env()
    assert settings.database_url == "sqlite:///./auralis.db"
    assert settings.max_upload_bytes == 5 * 1024 * 1024
    assert settings.groq_api_key is None
    assert settings.llm_enabled is False
    assert settings.max_queued_reports == 20


def test_values_are_read_from_environment(clean_env):
    clean_env.setenv("DATABASE_URL", "sqlite:///./other.db")
    clean_env.setenv("GROQ_API_KEY", "test-key")
    clean_env.setenv("MAX_UPLOAD_MB", "2")
    clean_env.setenv("CORS_ORIGINS", "http://a.test, http://b.test")
    clean_env.setenv("MAX_QUEUED_REPORTS", "7")
    settings = Settings.from_env()
    assert settings.database_url == "sqlite:///./other.db"
    assert settings.llm_enabled is True
    assert settings.max_upload_bytes == 2 * 1024 * 1024
    assert settings.cors_origins == ("http://a.test", "http://b.test")
    assert settings.max_queued_reports == 7


def test_empty_api_key_means_llm_disabled(clean_env):
    clean_env.setenv("GROQ_API_KEY", "")
    assert Settings.from_env().llm_enabled is False


def test_settings_are_immutable():
    with pytest.raises(dataclasses.FrozenInstanceError):
        Settings().database_url = "changed"  # type: ignore[misc]


def test_default_groq_model_is_one_groq_still_serves(clean_env):  # pylint: disable=unused-argument
    assert Settings.from_env().groq_model == SERVED_GROQ_MODEL
    assert Settings().groq_model == SERVED_GROQ_MODEL


def test_env_example_uses_the_served_groq_model():
    lines = ENV_EXAMPLE.read_text(encoding="utf-8").splitlines()
    assert f"GROQ_MODEL={SERVED_GROQ_MODEL}" in lines

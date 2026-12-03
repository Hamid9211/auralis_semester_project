"""White-box tests of engine creation: which driver options each kind of URL gets (CA-07)."""

import pytest
import sqlalchemy
from sqlalchemy.pool import StaticPool

from app.infrastructure.db import session


@pytest.fixture(name="captured")
def fixture_captured(monkeypatch) -> dict:
    """Replace create_engine where session.py uses it and record the arguments it receives."""
    calls: dict = {}
    real_create_engine = sqlalchemy.create_engine

    def fake_create_engine(url, **kwargs):
        calls["url"] = url
        calls["kwargs"] = kwargs
        # A real in-memory engine, so no database driver for the given URL is needed.
        return real_create_engine("sqlite://")

    monkeypatch.setattr(session, "create_engine", fake_create_engine)
    return calls


def test_non_sqlite_url_gets_no_sqlite_connect_args(captured):
    # TC-WB-01: covers the branches where the URL does not start with "sqlite".
    url = "postgresql://user:secret@localhost/auralis"
    session.create_db_engine(url)
    assert captured["url"] == url
    assert "connect_args" not in captured["kwargs"]
    assert "poolclass" not in captured["kwargs"]


def test_file_sqlite_url_gets_connect_args_but_no_static_pool(captured):
    # TC-WB-01: a file database is SQLite but not in-memory, so it keeps the normal pool.
    session.create_db_engine("sqlite:///auralis.db")
    assert captured["kwargs"]["connect_args"] == {"check_same_thread": False}
    assert "poolclass" not in captured["kwargs"]


def test_in_memory_sqlite_url_gets_a_static_pool(captured):
    session.create_db_engine("sqlite://")
    assert captured["kwargs"]["poolclass"] is StaticPool

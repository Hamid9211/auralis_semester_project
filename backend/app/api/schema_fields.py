"""Build response schemas from the domain dataclasses (RF-1, CA-08).

The domain dataclasses are the single source of truth for field names and
types. A response schema that mirrors one of them inherits a Pydantic base
generated from it here, instead of repeating the field list in the API layer.
"""

from dataclasses import fields
from typing import Any

from pydantic import BaseModel, create_model


def fields_model(source: type, *, exclude: tuple[str, ...] = ()) -> type[BaseModel]:
    """A Pydantic model with the fields of the dataclass `source`, in the same order.

    Every field is required. Fields named in `exclude` are left out, so the
    schema can declare its own (nested) version of them.
    """
    definitions: dict[str, Any] = {
        f.name: (f.type, ...) for f in fields(source) if f.name not in exclude
    }
    return create_model(f"{source.__name__}Fields", **definitions)


def field_values(instance: object, model: type[BaseModel]) -> dict[str, Any]:
    """The attributes of `instance` named by the fields of `model` (a fields_model)."""
    return {name: getattr(instance, name) for name in model.model_fields}

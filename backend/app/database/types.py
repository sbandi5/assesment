from typing import Any

from sqlalchemy import JSON, Enum, String
from sqlalchemy.dialects.postgresql import CITEXT, JSONB

JSONBType = JSON().with_variant(JSONB(), "postgresql")
CITextType = String().with_variant(CITEXT(), "postgresql")


def enum_type(enum_class: type[Any], *, name: str) -> Enum:
    return Enum(
        enum_class,
        name=name,
        native_enum=False,
        create_constraint=True,
        validate_strings=True,
        values_callable=lambda members: [member.value for member in members],
    )

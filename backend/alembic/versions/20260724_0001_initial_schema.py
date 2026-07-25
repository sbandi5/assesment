"""Create the complete initial application schema.

Revision ID: 20260724_0001
Revises:
"""

from collections.abc import Sequence

from alembic import op
from app.models import Base
from sqlalchemy import text

revision: str = "20260724_0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        for extension in ("pgcrypto", "citext", "pg_trgm"):
            bind.execute(text(f'CREATE EXTENSION IF NOT EXISTS "{extension}"'))
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    Base.metadata.drop_all(bind=op.get_bind())

from collections.abc import Generator
from datetime import UTC, datetime
from pathlib import Path

import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.exc import IntegrityError, StatementError
from sqlalchemy.orm import Session, configure_mappers

import app.models  # noqa: F401
from app.database.base import Base
from app.models import Client, Document, DocumentPage, DocumentVersion, Firm, User
from app.models.enums import ClientType, FirmStatus


@pytest.fixture
def session() -> Generator[Session]:
    engine = create_engine("sqlite:///:memory:")
    event.listen(
        engine, "connect", lambda connection, _: connection.execute("PRAGMA foreign_keys=ON")
    )
    Base.metadata.create_all(engine)
    with Session(engine) as database_session:
        yield database_session


def test_complete_schema_and_mappers() -> None:
    configure_mappers()
    assert len(Base.metadata.tables) == 33
    assert {"firms", "tax_returns", "ai_recommendations", "questionnaire_answers"} <= set(
        Base.metadata.tables
    )


def test_relationships_and_owned_child_cascade(session: Session) -> None:
    firm = Firm(name="Test Firm", slug="test-firm")
    session.add(firm)
    session.flush()
    client = Client(
        firm_id=firm.id,
        client_code="C-1",
        client_type=ClientType.INDIVIDUAL,
        display_name="Demo Client",
    )
    document = Document(firm_id=firm.id, client=client, display_name="W-2")
    version = DocumentVersion(
        firm_id=firm.id,
        document=document,
        version_number=1,
        original_filename="w2.pdf",
        mime_type="application/pdf",
        file_size_bytes=1,
        storage_key="w2.pdf",
        checksum_sha256="0" * 64,
    )
    version.pages.append(DocumentPage(firm_id=firm.id, page_number=1))
    session.add_all([client, document])
    session.commit()
    page_id = version.pages[0].id
    session.delete(version)
    session.commit()
    assert session.get(DocumentPage, page_id) is None
    assert client.documents if hasattr(client, "documents") else document.client is client


def test_unique_constraint(session: Session) -> None:
    session.add_all([Firm(name="One", slug="same"), Firm(name="Two", slug="same")])
    with pytest.raises(IntegrityError):
        session.commit()


def test_enum_validation(session: Session) -> None:
    session.add(Firm(name="Invalid", slug="invalid", status="not-a-status"))
    with pytest.raises(StatementError):
        session.commit()
    assert FirmStatus.ACTIVE.value == "active"


def test_soft_delete_preserves_record(session: Session) -> None:
    firm = Firm(name="Firm", slug="soft-delete")
    user = User(
        firm=firm,
        firm_id=firm.id,
        email="user@example.test",
        display_name="User",
        deleted_at=datetime.now(UTC),
    )
    session.add(user)
    session.commit()
    session.expire_all()
    persisted = session.get(User, user.id)
    assert persisted is not None
    assert persisted.deleted_at is not None


def test_initial_migration_declares_head() -> None:
    revision = (
        Path(__file__).parents[2] / "alembic" / "versions" / "20260724_0001_initial_schema.py"
    )
    source = revision.read_text()
    assert 'revision: str = "20260724_0001"' in source
    assert "Base.metadata.create_all" in source

import asyncio
import random
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import SessionFactory
from app.models import (
    AIProcessingRun,
    AIRecommendation,
    Client,
    Document,
    DocumentVersion,
    Firm,
    Notification,
    Role,
    Task,
    TaxReturn,
    User,
    UserRole,
)
from app.models.enums import (
    AIRunState,
    ClientStatus,
    ClientType,
    DocumentProcessingStatus,
    DocumentReviewStatus,
    DocumentType,
    NotificationChannel,
    Priority,
    RecommendationStatus,
    ReturnStatus,
    ReturnType,
    RiskLevel,
    RoleCode,
    TaskStatus,
    UploadSource,
    UserStatus,
)

TARGET_COUNTS = {
    "clients": 25,
    "documents": 120,
    "tax_returns": 75,
    "tasks": 40,
    "ai_recommendations": 250,
    "notifications": 40,
}


@dataclass(frozen=True)
class SeedSummary:
    firm_id: str
    counts: dict[str, int]
    already_seeded: bool = False


async def _firm_counts(session: AsyncSession, firm_id: object) -> dict[str, int]:
    models: dict[str, Any] = {
        "clients": Client,
        "documents": Document,
        "tax_returns": TaxReturn,
        "tasks": Task,
        "ai_recommendations": AIRecommendation,
        "notifications": Notification,
    }
    return {
        name: int(
            (
                await session.execute(
                    select(func.count()).select_from(model).where(model.firm_id == firm_id)
                )
            ).scalar_one()
        )
        for name, model in models.items()
    }


async def seed_demo_data(session: AsyncSession) -> SeedSummary:
    """Create a deterministic, idempotent enterprise demonstration dataset."""

    existing = await session.scalar(select(Firm).where(Firm.slug == "ledgerly-enterprise-demo"))
    if existing:
        counts = await _firm_counts(session, existing.id)
        if counts != TARGET_COUNTS:
            raise RuntimeError(
                "The enterprise demo tenant exists with partial data. "
                "Use a clean database or remove that tenant before reseeding."
            )
        return SeedSummary(firm_id=str(existing.id), counts=counts, already_seeded=True)

    rng = random.Random(20260724)
    now = datetime.now(UTC)
    firm = Firm(
        name="Ledgerly Enterprise Demo",
        slug="ledgerly-enterprise-demo",
        timezone="America/Denver",
        settings={"demo": True, "tax_year": 2025},
    )
    session.add(firm)
    await session.flush()

    role_codes = (
        RoleCode.FIRM_ADMIN,
        RoleCode.MANAGER,
        RoleCode.CPA,
        RoleCode.REVIEWER,
        RoleCode.PREPARER,
    )
    roles = {
        code: Role(
            firm_id=firm.id,
            code=code,
            name=code.value.replace("_", " ").title(),
        )
        for code in role_codes
    }
    users = [
        User(
            firm_id=firm.id,
            email=f"{name.lower().replace(' ', '.')}@ledgerly.demo",
            display_name=name,
            status=UserStatus.ACTIVE,
        )
        for name in (
            "Maya Chen",
            "Elena Ruiz",
            "Marcus Reed",
            "Jordan Bell",
            "Priya Shah",
            "Noah Williams",
        )
    ]
    session.add_all([*roles.values(), *users])
    await session.flush()
    session.add_all(
        UserRole(
            firm_id=firm.id,
            user_id=user.id,
            role_id=roles[
                (
                    RoleCode.FIRM_ADMIN,
                    RoleCode.MANAGER,
                    RoleCode.CPA,
                    RoleCode.REVIEWER,
                    RoleCode.PREPARER,
                    RoleCode.PREPARER,
                )[index]
            ].id,
        )
        for index, user in enumerate(users)
    )

    client_names = [
        "Summit Ridge Partners",
        "Harbor & Pine Studio",
        "Northstar Medical Group",
        "Avery Thompson",
        "Cedarline Construction",
        "Bluebird Hospitality",
        "Priya and Arun Mehta",
        "Juniper Labs",
        "Westfield Design Co.",
        "Mateo Alvarez",
        "Alpine Peak Ventures",
        "Orchard Street Foods",
        "Redwood Advisory Group",
        "Clearwater Dental",
        "Sagebrush Manufacturing",
        "Meridian Retail Collective",
        "Willow Creek Foundation",
        "Atlas Engineering",
        "Keystone Property Group",
        "Lighthouse Creative",
        "Amelia Brooks",
        "Daniel Kim",
        "Silverline Logistics",
        "Evergreen Wellness",
        "Copper Mountain Energy",
    ]
    clients = [
        Client(
            firm_id=firm.id,
            client_code=f"CL-{1001 + index}",
            client_type=(
                ClientType.INDIVIDUAL if index in {3, 6, 9, 20, 21} else ClientType.ORGANIZATION
            ),
            display_name=name,
            legal_name=name,
            status=rng.choice(
                [
                    ClientStatus.ACTIVE,
                    ClientStatus.ACTIVE,
                    ClientStatus.ACTIVE,
                    ClientStatus.INACTIVE,
                ]
            ),
            metadata_={
                "email": f"finance{index + 1}@example.demo",
                "phone": f"+1-303-555-{1000 + index}",
                "industry": rng.choice(
                    ["Professional services", "Healthcare", "Hospitality", "Technology", "Retail"]
                ),
            },
            created_by=users[0].id,
        )
        for index, name in enumerate(client_names)
    ]
    session.add_all(clients)
    await session.flush()

    return_statuses = [
        ReturnStatus.PREPARATION,
        ReturnStatus.READY_FOR_REVIEW,
        ReturnStatus.CPA_REVIEW,
        ReturnStatus.WAITING_FOR_CLIENT,
        ReturnStatus.COMPLETED,
        ReturnStatus.FILED,
    ]
    tax_returns: list[TaxReturn] = []
    for client_index, client in enumerate(clients):
        for tax_year in (2023, 2024, 2025):
            status_value = rng.choice(return_statuses)
            progress = {
                ReturnStatus.WAITING_FOR_CLIENT: 35,
                ReturnStatus.PREPARATION: 62,
                ReturnStatus.READY_FOR_REVIEW: 82,
                ReturnStatus.CPA_REVIEW: 90,
                ReturnStatus.FILED: 98,
                ReturnStatus.COMPLETED: 100,
            }[status_value]
            tax_returns.append(
                TaxReturn(
                    firm_id=firm.id,
                    client_id=client.id,
                    tax_year=tax_year,
                    return_type=(
                        ReturnType.INDIVIDUAL
                        if client.client_type == ClientType.INDIVIDUAL
                        else rng.choice(
                            [
                                ReturnType.BUSINESS,
                                ReturnType.PARTNERSHIP,
                                ReturnType.S_CORPORATION,
                            ]
                        )
                    ),
                    current_status=status_value,
                    priority=rng.choice(list(Priority)),
                    assigned_preparer_id=users[4 + (client_index % 2)].id,
                    assigned_reviewer_id=users[2 + (client_index % 2)].id,
                    filing_deadline=date(tax_year + 1, 4, 15),
                    progress_percentage=progress,
                    next_action="Complete the next workflow checkpoint.",
                    created_by=users[0].id,
                )
            )
    session.add_all(tax_returns)
    await session.flush()

    document_types = list(DocumentType)
    documents: list[Document] = []
    for index in range(TARGET_COUNTS["documents"]):
        tax_return = tax_returns[index % len(tax_returns)]
        document_type = document_types[index % len(document_types)]
        documents.append(
            Document(
                firm_id=firm.id,
                client_id=tax_return.client_id,
                primary_return_id=tax_return.id,
                display_name=f"{document_type.value.replace('_', ' ').title()} {index + 1}.pdf",
                document_type=document_type,
                tax_year=tax_return.tax_year,
                processing_status=rng.choice(
                    [
                        DocumentProcessingStatus.PROCESSED,
                        DocumentProcessingStatus.PROCESSED,
                        DocumentProcessingStatus.PROCESSING,
                        DocumentProcessingStatus.QUEUED,
                    ]
                ),
                review_status=rng.choice(list(DocumentReviewStatus)),
                upload_source=rng.choice(list(UploadSource)),
                uploaded_by=users[index % len(users)].id,
                page_count=rng.randint(1, 18),
            )
        )
    session.add_all(documents)
    await session.flush()

    versions = [
        DocumentVersion(
            firm_id=firm.id,
            document_id=document.id,
            version_number=1,
            original_filename=document.display_name.lower().replace(" ", "-"),
            mime_type="application/pdf",
            file_size_bytes=25_000 + index * 731,
            storage_key=f"demo/{firm.id}/documents/{document.id}/v1.pdf",
            checksum_sha256=f"{index:064x}",
            uploaded_by=users[index % len(users)].id,
        )
        for index, document in enumerate(documents)
    ]
    session.add_all(versions)
    await session.flush()
    for document, version in zip(documents, versions, strict=True):
        document.current_version_id = version.id

    processing_runs = [
        AIProcessingRun(
            firm_id=firm.id,
            return_id=document.primary_return_id,
            document_id=document.id,
            document_version_id=version.id,
            processing_type=rng.choice(["extraction", "validation", "recommendation"]),
            provider_name="mock-ai-provider",
            model_name="ledgerly-demo-model",
            model_version="2026-07",
            pipeline_version="demo-v2",
            state=AIRunState.COMPLETED,
            started_at=now - timedelta(days=index % 10, minutes=8),
            completed_at=now - timedelta(days=index % 10),
            input_metadata={"mock": True},
            output_metadata={"records_processed": rng.randint(3, 20)},
        )
        for index, (document, version) in enumerate(zip(documents, versions, strict=True))
    ]
    session.add_all(processing_runs)
    await session.flush()

    categories = ["income", "deduction", "withholding", "credit", "classification"]
    recommendations = []
    for index in range(TARGET_COUNTS["ai_recommendations"]):
        run = processing_runs[index % len(processing_runs)]
        confidence = Decimal(rng.randint(45, 99)) / Decimal(100)
        recommendations.append(
            AIRecommendation(
                firm_id=firm.id,
                processing_run_id=run.id,
                return_id=run.return_id,
                document_id=run.document_id,
                category=categories[index % len(categories)],
                title=f"Review {categories[index % len(categories)]} item {index + 1}",
                summary="Mock recommendation generated for the enterprise demonstration dataset.",
                detailed_explanation=(
                    "The recommendation compares extracted source values with the return workpaper."
                ),
                confidence_score=confidence,
                risk_level=rng.choice(list(RiskLevel)),
                status=rng.choice(
                    [
                        RecommendationStatus.PENDING_REVIEW,
                        RecommendationStatus.PENDING_REVIEW,
                        RecommendationStatus.ACCEPTED,
                        RecommendationStatus.REJECTED,
                        RecommendationStatus.EDITED,
                    ]
                ),
                suggested_action="Review the source evidence and confirm the suggested value.",
                potential_tax_impact=Decimal(rng.randint(50, 25_000)),
                impact_currency="USD",
                generation_metadata={"mock": True, "seed_index": index},
            )
        )
    session.add_all(recommendations)
    await session.flush()

    tasks = []
    for index in range(TARGET_COUNTS["tasks"]):
        task_status = rng.choice(
            [
                TaskStatus.OPEN,
                TaskStatus.IN_PROGRESS,
                TaskStatus.AWAITING_REVIEW,
                TaskStatus.COMPLETED,
            ]
        )
        completed_at = (
            now - timedelta(days=index % 8) if task_status == TaskStatus.COMPLETED else None
        )
        recommendation = recommendations[index]
        tasks.append(
            Task(
                firm_id=firm.id,
                client_id=clients[index % len(clients)].id,
                return_id=recommendation.return_id,
                document_id=recommendation.document_id,
                recommendation_id=recommendation.id,
                title=f"Enterprise demo task {index + 1}",
                description="Resolve the assigned review checkpoint.",
                task_type=rng.choice(["document_review", "client_follow_up", "return_review"]),
                status=task_status,
                priority=rng.choice(list(Priority)),
                created_by=users[0].id,
                assignee_id=users[2 + (index % 4)].id,
                due_at=now + timedelta(days=(index % 18) - 4),
                completed_at=completed_at,
            )
        )
    session.add_all(tasks)

    event_types = [
        "document_uploaded",
        "ai_review_completed",
        "recommendation_attention",
        "task_assigned",
        "deadline_approaching",
        "client_message",
        "return_status_changed",
    ]
    notifications = [
        Notification(
            firm_id=firm.id,
            recipient_id=users[index % len(users)].id,
            event_type=event_types[index % len(event_types)],
            title=event_types[index % len(event_types)].replace("_", " ").title(),
            body=f"Enterprise demo notification {index + 1}.",
            entity_type="tax_return",
            entity_id=tax_returns[index % len(tax_returns)].id,
            channel=NotificationChannel.IN_APP,
            idempotency_key=f"enterprise-demo-{index + 1}",
            read_at=now - timedelta(hours=index) if index % 3 == 0 else None,
            delivered_at=now - timedelta(hours=index),
            created_at=now - timedelta(hours=index),
        )
        for index in range(TARGET_COUNTS["notifications"])
    ]
    session.add_all(notifications)
    await session.commit()
    counts = await _firm_counts(session, firm.id)
    if counts != TARGET_COUNTS:
        raise RuntimeError(f"Seed count verification failed: {counts!r}")
    return SeedSummary(firm_id=str(firm.id), counts=counts)


async def main() -> None:
    async with SessionFactory() as session:
        summary = await seed_demo_data(session)
    state = "already present" if summary.already_seeded else "created"
    print(f"Enterprise demo dataset {state} for firm {summary.firm_id}: {summary.counts}")


if __name__ == "__main__":
    asyncio.run(main())

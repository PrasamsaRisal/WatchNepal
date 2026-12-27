import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    desc,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from backend.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def uuid_pk() -> Mapped[uuid.UUID]:
    return mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        server_default=text("gen_random_uuid()"),
    )


def created_at_column() -> Mapped[datetime]:
    return mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=text("now()"),
    )


ROLE_CHECK = "role IN ('ADMIN', 'VIEWER')"
STATUS_CHECK = "status IN ('UP', 'DEGRADED', 'DOWN', 'ERROR', 'UNKNOWN')"
SITE_STATUS_CHECK = "current_status IN ('UP', 'DEGRADED', 'DOWN', 'ERROR', 'UNKNOWN')"
SEVERITY_CHECK = "severity IN ('INFO', 'WARNING', 'CRITICAL')"
INCIDENT_TYPE_CHECK = (
    "type IN ('DOWNTIME', 'HIGH_LATENCY', 'DNS_FAILURE', 'TLS_ISSUE', 'CONTENT_CHANGE')"
)
CHECK_TYPE_CHECK = "check_type IN ('HTTP', 'DNS', 'TLS')"
EVENT_TYPE_CHECK = (
    "event_type IN ('OPENED', 'SEVERITY_CHANGED', 'ACKNOWLEDGED', 'RESOLVED')"
)


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = uuid_pk()
    google_sub: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    email: Mapped[str] = mapped_column(Text, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = created_at_column()


class Domain(Base):
    __tablename__ = "domains"
    __table_args__ = (
        CheckConstraint("hostname = lower(hostname)", name="hostname_lowercase"),
        Index(
            "uq_domains_hostname_verified",
            "hostname",
            unique=True,
            postgresql_where=text("verified_at IS NOT NULL"),
        ),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    hostname: Mapped[str] = mapped_column(Text, nullable=False)
    token_hash: Mapped[str] = mapped_column(Text, nullable=False)
    token_expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = created_at_column()


class DomainMembership(Base):
    __tablename__ = "domain_memberships"
    __table_args__ = (
        CheckConstraint(ROLE_CHECK, name="role_valid"),
        Index("ix_domain_memberships_user_id", "user_id"),
    )

    domain_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("domains.id", ondelete="RESTRICT"),
        primary_key=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        primary_key=True,
    )
    role: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = created_at_column()


class MonitoredSite(Base):
    __tablename__ = "monitored_sites"
    __table_args__ = (
        CheckConstraint(SITE_STATUS_CHECK, name="current_status_valid"),
        CheckConstraint("interval_seconds > 0", name="interval_seconds_positive"),
        CheckConstraint("timeout_ms > 0", name="timeout_ms_positive"),
        Index("ix_monitored_sites_domain_id", "domain_id"),
        Index("ix_monitored_sites_created_by", "created_by"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    domain_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("domains.id", ondelete="RESTRICT"),
        nullable=True,
    )
    created_by: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=True,
    )
    name: Mapped[str] = mapped_column(Text, nullable=False)
    url: Mapped[str] = mapped_column(Text, nullable=False)
    interval_seconds: Mapped[int] = mapped_column(
        Integer, nullable=False, default=300, server_default=text("300")
    )
    timeout_ms: Mapped[int] = mapped_column(
        Integer, nullable=False, default=10000, server_default=text("10000")
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    current_status: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="UNKNOWN",
        server_default=text("'UNKNOWN'"),
    )
    baseline_hash: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = created_at_column()


class MonitoringRun(Base):
    __tablename__ = "monitoring_runs"
    __table_args__ = (
        CheckConstraint(STATUS_CHECK, name="status_valid"),
        Index("ix_monitoring_runs_site_id_started_at", "site_id", desc("started_at")),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    site_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("monitored_sites.id", ondelete="RESTRICT"),
        nullable=False,
    )
    status: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="UNKNOWN",
        server_default=text("'UNKNOWN'"),
    )
    started_at: Mapped[datetime] = created_at_column()
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class CheckResult(Base):
    __tablename__ = "check_results"
    __table_args__ = (
        CheckConstraint(CHECK_TYPE_CHECK, name="check_type_valid"),
        CheckConstraint(STATUS_CHECK, name="status_valid"),
        Index("ix_check_results_run_id", "run_id"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    run_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("monitoring_runs.id", ondelete="RESTRICT"),
        nullable=False,
    )
    probe_name: Mapped[str] = mapped_column(Text, nullable=False)
    check_type: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(Text, nullable=False)
    http_status: Mapped[int | None] = mapped_column(Integer, nullable=True)
    response_time_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    tls_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    content_hash: Mapped[str | None] = mapped_column(Text, nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    checked_at: Mapped[datetime] = created_at_column()


class Incident(Base):
    __tablename__ = "incidents"
    __table_args__ = (
        CheckConstraint(INCIDENT_TYPE_CHECK, name="type_valid"),
        CheckConstraint(SEVERITY_CHECK, name="severity_valid"),
        Index("ix_incidents_site_id_opened_at", "site_id", "opened_at"),
        Index(
            "uq_incidents_site_id_type_active",
            "site_id",
            "type",
            unique=True,
            postgresql_where=text("resolved_at IS NULL"),
        ),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    site_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("monitored_sites.id", ondelete="RESTRICT"),
        nullable=False,
    )
    type: Mapped[str] = mapped_column(Text, nullable=False)
    severity: Mapped[str] = mapped_column(Text, nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    opened_at: Mapped[datetime] = created_at_column()
    acknowledged_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    acknowledged_by: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=True,
    )
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class IncidentEvent(Base):
    __tablename__ = "incident_events"
    __table_args__ = (
        CheckConstraint(EVENT_TYPE_CHECK, name="event_type_valid"),
        Index("ix_incident_events_incident_id_created_at", "incident_id", "created_at"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    incident_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("incidents.id", ondelete="RESTRICT"),
        nullable=False,
    )
    event_type: Mapped[str] = mapped_column(Text, nullable=False)
    actor_user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=True,
    )
    message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = created_at_column()

import hashlib
import uuid
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update
from . import models, schemas
import json

async def create_audit_log(
    db: AsyncSession,
    actor_reference: str,
    actor_role: str,
    action: str,
    target_type: str,
    target_id: str,
    jurisdiction: str = None,
    outcome: str = "SUCCESS",
    old_value_summary: str = None,
    new_value_summary: str = None,
    ip_marker: str = "127.0.0.1"
):
    event_id = f"AUDIT_DEMO_{uuid.uuid4().hex[:8]}"
    log = models.AuditLog(
        event_id=event_id,
        actor_reference=actor_reference,
        actor_role=actor_role,
        action=action,
        target_type=target_type,
        target_id=target_id,
        jurisdiction=jurisdiction,
        outcome=outcome,
        old_value_summary=old_value_summary,
        new_value_summary=new_value_summary,
        ip_marker=ip_marker
    )
    db.add(log)
    await db.commit()
    return log

async def get_parcel_by_ulpin(db: AsyncSession, ulpin: str):
    stmt = select(models.Parcel).where(models.Parcel.ulpin == ulpin)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()

async def get_citizen_parcels(db: AsyncSession, citizen_reference: str):
    stmt = select(models.Parcel).where(models.Parcel.linked_citizen_reference == citizen_reference)
    result = await db.execute(stmt)
    return result.scalars().all()

async def get_parcels_by_jurisdiction(db: AsyncSession, jurisdiction_code: str):
    stmt = select(models.Parcel).where(models.Parcel.jurisdiction_code == jurisdiction_code)
    result = await db.execute(stmt)
    return result.scalars().all()

async def create_workflow_case(db: AsyncSession, ulpin: str, case: schemas.WorkflowCaseCreate, initiator: models.User):
    role = case.target_official_role or "Revenue Officer"
    new_case = models.WorkflowCase(
        ulpin=ulpin,
        case_type=case.case_type or "CORRECTION",
        description=case.description,
        assigned_role=role,
        proposed_data=str(case.proposed_changes) if case.proposed_changes else None,
        initiator_reference=initiator.officer_reference or initiator.citizen_reference or initiator.username or "UNKNOWN"
    )
    db.add(new_case)
    
    # Audit log
    await create_audit_log(
        db=db,
        actor_reference=initiator.officer_reference or initiator.citizen_reference or initiator.username or "UNKNOWN",
        actor_role=initiator.role,
        action="WORKFLOW_CREATED",
        target_type="WORKFLOW",
        target_id=ulpin,
        new_value_summary=f"Type: {case.case_type or 'CORRECTION'}, Assigned To: {role}"
    )
    
    await db.commit()
    await db.refresh(new_case)
    return new_case

import json
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas, models, crud, deps, database
from ..csv_loader import TAX_DATA, ROR_DATA, REGISTRATION_DATA, PLANNING_DATA, LOCATION_DATA, PARCEL_DATA

router = APIRouter(prefix="/applications", tags=["data-correction-applications"])

# Centralized Single Source of Truth Mapping Panels to Owning Official Roles
PANEL_ROLE_MAP = {
    "municipal_tax": "Municipality Officer",
    "ror": "Revenue Officer",
    "registration": "Registrar",
    "planning": "System Admin",
    "location": "Revenue Officer",
    "parcel": "Surveyor"
}

def is_role_owner_of_panel(user_role: str, source_panel: str) -> bool:
    """Checks whether the official's user_role matches the owning role for source_panel."""
    expected_role = PANEL_ROLE_MAP.get(source_panel)
    if not expected_role:
        return False
    if user_role == expected_role:
        return True
    # Sub-Registrar / Registrar alias handling
    if expected_role == "Registrar" and user_role in ["Registrar", "Sub-Registrar"]:
        return True
    return False

@router.post("/submit", response_model=schemas.DataCorrectionApplicationOut)
async def submit_data_correction_application(
    payload: schemas.DataCorrectionSubmit,
    current_user: models.User = Depends(deps.get_current_active_citizen),
    db: AsyncSession = Depends(database.get_db)
):
    """Citizen submits an editable panel data-correction application."""
    if not payload.assigned_role:
        raise HTTPException(status_code=400, detail="Target official (assigned_role) is required.")

    app = models.DataCorrectionApplication(
        ulpin=payload.ulpin,
        citizen_id=current_user.citizen_reference or current_user.username,
        source_panel=payload.source_panel,
        proposed_values=json.dumps(payload.proposed_values),
        current_values=json.dumps(payload.current_values),
        assigned_role=payload.assigned_role,
        status="pending"
    )
    db.add(app)
    await db.commit()
    await db.refresh(app)

    # Log Audit Trail
    await crud.create_audit_log(
        db=db,
        actor_reference=current_user.citizen_reference or current_user.username,
        actor_role=current_user.role,
        action="APPLICATION_SUBMITTED",
        target_type="APPLICATION",
        target_id=str(app.id),
        new_value_summary=f"Panel: {payload.source_panel}, Assigned: {payload.assigned_role}"
    )

    return app

@router.get("/my-applications", response_model=List[schemas.DataCorrectionApplicationOut])
async def get_citizen_applications(
    current_user: models.User = Depends(deps.get_current_active_citizen),
    db: AsyncSession = Depends(database.get_db)
):
    """Returns applications submitted by the current citizen."""
    citizen_ref = current_user.citizen_reference or current_user.username
    stmt = select(models.DataCorrectionApplication).where(
        models.DataCorrectionApplication.citizen_id == citizen_ref
    )
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/parcel/{ulpin}", response_model=List[schemas.DataCorrectionApplicationOut])
async def get_parcel_applications(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """Returns applications for a specific ULPIN (to display pending indicators on panel cards)."""
    stmt = select(models.DataCorrectionApplication).where(
        models.DataCorrectionApplication.ulpin == ulpin
    )
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/review-queue", response_model=List[schemas.DataCorrectionApplicationOut])
async def get_officer_review_queue(
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    """Returns pending applications assigned to the officer's role."""
    user_role = current_user.role
    if user_role == "System Admin":
        stmt = select(models.DataCorrectionApplication).where(
            models.DataCorrectionApplication.status == "pending"
        )
    elif user_role in ["Registrar", "Sub-Registrar"]:
        stmt = select(models.DataCorrectionApplication).where(
            models.DataCorrectionApplication.status == "pending",
            models.DataCorrectionApplication.assigned_role.in_(["Registrar", "Sub-Registrar"])
        )
    else:
        stmt = select(models.DataCorrectionApplication).where(
            models.DataCorrectionApplication.status == "pending",
            models.DataCorrectionApplication.assigned_role == user_role
        )
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/reviewed", response_model=List[schemas.DataCorrectionApplicationOut])
async def get_officer_reviewed_applications(
    status_filter: Optional[str] = None,
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    """Returns processed applications (approved/rejected) reviewed by the officer."""
    officer_ref = current_user.officer_reference or current_user.username
    if current_user.role == "System Admin":
        stmt = select(models.DataCorrectionApplication).where(
            models.DataCorrectionApplication.status != "pending"
        )
    else:
        stmt = select(models.DataCorrectionApplication).where(
            models.DataCorrectionApplication.reviewed_by == officer_ref,
            models.DataCorrectionApplication.status != "pending"
        )
    if status_filter and status_filter != "all":
        stmt = stmt.where(models.DataCorrectionApplication.status == status_filter)
    
    stmt = stmt.order_by(models.DataCorrectionApplication.reviewed_at.desc())
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/stats")
async def get_officer_review_stats(
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    """Returns summary stats of applications processed by this officer."""
    officer_ref = current_user.officer_reference or current_user.username
    if current_user.role == "System Admin":
        stmt = select(models.DataCorrectionApplication).where(
            models.DataCorrectionApplication.status != "pending"
        )
    else:
        stmt = select(models.DataCorrectionApplication).where(
            models.DataCorrectionApplication.reviewed_by == officer_ref,
            models.DataCorrectionApplication.status != "pending"
        )
    result = await db.execute(stmt)
    apps = result.scalars().all()
    
    total = len(apps)
    approved = len([a for a in apps if a.status == "approved"])
    rejected = len([a for a in apps if a.status == "rejected"])
    approval_rate = round((approved / total * 100), 1) if total > 0 else 0.0

    return {
        "total_processed": total,
        "approved": approved,
        "rejected": rejected,
        "approval_rate": approval_rate
    }

@router.post("/{app_id}/approve", response_model=schemas.DataCorrectionApplicationOut)
async def approve_application(
    app_id: int,
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    """Approves an application and mutates underlying record. Strictly requires owning official role."""
    stmt = select(models.DataCorrectionApplication).where(models.DataCorrectionApplication.id == app_id)
    result = await db.execute(stmt)
    app = result.scalar_one_or_none()

    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    if app.status != "pending":
        raise HTTPException(status_code=400, detail=f"Application is already {app.status}")

    # SERVER-SIDE PERMISSION ENFORCEMENT:
    # Check if current_user.role matches PANEL_ROLE_MAP[app.source_panel]
    if not is_role_owner_of_panel(current_user.role, app.source_panel):
        owning_role = PANEL_ROLE_MAP.get(app.source_panel, "Owning Department")
        raise HTTPException(
            status_code=403,
            detail=f"Forbidden: Only {owning_role} can approve corrections for panel '{app.source_panel}'. Current role: {current_user.role}"
        )

    # Apply proposed values to underlying dataset
    proposed = json.loads(app.proposed_values)
    ulpin = app.ulpin

    if app.source_panel == "municipal_tax":
        if ulpin in TAX_DATA:
            TAX_DATA[ulpin].update(proposed)
            # Recalculate total_due_inr
            prop_tax = float(TAX_DATA[ulpin].get("property_tax_inr") or 0.0)
            land_tax = float(TAX_DATA[ulpin].get("land_tax_inr") or 0.0)
            water_tax = float(TAX_DATA[ulpin].get("water_tax_inr") or 0.0)
            san_cess = float(TAX_DATA[ulpin].get("sanitation_cess_inr") or 0.0)
            dev_cess = float(TAX_DATA[ulpin].get("development_cess_inr") or 0.0)
            arr = float(TAX_DATA[ulpin].get("outstanding_arrears_inr") or 0.0)
            TAX_DATA[ulpin]["total_due_inr"] = prop_tax + land_tax + water_tax + san_cess + dev_cess + arr

        # Also update DB Parcel if present
        p_stmt = select(models.Parcel).where(models.Parcel.ulpin == ulpin)
        p_res = await db.execute(p_stmt)
        parcel = p_res.scalar_one_or_none()
        if parcel:
            if "total_due_inr" in TAX_DATA.get(ulpin, {}):
                parcel.property_tax_due_amount = TAX_DATA[ulpin]["total_due_inr"]

    elif app.source_panel == "ror":
        if ulpin in ROR_DATA:
            ROR_DATA[ulpin].update(proposed)

    elif app.source_panel == "registration":
        if ulpin in REGISTRATION_DATA:
            REGISTRATION_DATA[ulpin].update(proposed)

    elif app.source_panel == "planning":
        if ulpin in PLANNING_DATA:
            PLANNING_DATA[ulpin].update(proposed)

    elif app.source_panel == "location":
        if ulpin in LOCATION_DATA:
            LOCATION_DATA[ulpin].update(proposed)

    elif app.source_panel == "parcel":
        if ulpin in PARCEL_DATA:
            PARCEL_DATA[ulpin].update(proposed)

    # Mark approved
    app.status = "approved"
    app.reviewed_by = current_user.officer_reference or current_user.username
    app.reviewed_at = datetime.now()

    # Log Audit Trail with diff
    await crud.create_audit_log(
        db=db,
        actor_reference=current_user.officer_reference or current_user.username,
        actor_role=current_user.role,
        action="APPLICATION_APPROVED",
        target_type="APPLICATION",
        target_id=str(app.id),
        old_value_summary=app.current_values,
        new_value_summary=app.proposed_values
    )

    await db.commit()
    await db.refresh(app)
    return app

@router.post("/{app_id}/reject", response_model=schemas.DataCorrectionApplicationOut)
async def reject_application(
    app_id: int,
    payload: schemas.DataCorrectionReviewRequest,
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    """Rejects an application. Strictly requires review_notes and owning official role."""
    if not payload.review_notes or not payload.review_notes.strip():
        raise HTTPException(status_code=400, detail="Review notes explaining rejection reason are required.")

    stmt = select(models.DataCorrectionApplication).where(models.DataCorrectionApplication.id == app_id)
    result = await db.execute(stmt)
    app = result.scalar_one_or_none()

    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    if app.status != "pending":
        raise HTTPException(status_code=400, detail=f"Application is already {app.status}")

    # SERVER-SIDE PERMISSION ENFORCEMENT:
    if not is_role_owner_of_panel(current_user.role, app.source_panel):
        owning_role = PANEL_ROLE_MAP.get(app.source_panel, "Owning Department")
        raise HTTPException(
            status_code=403,
            detail=f"Forbidden: Only {owning_role} can reject corrections for panel '{app.source_panel}'. Current role: {current_user.role}"
        )

    app.status = "rejected"
    app.review_notes = payload.review_notes.strip()
    app.reviewed_by = current_user.officer_reference or current_user.username
    app.reviewed_at = datetime.now()

    # Log Audit Trail
    await crud.create_audit_log(
        db=db,
        actor_reference=current_user.officer_reference or current_user.username,
        actor_role=current_user.role,
        action="APPLICATION_REJECTED",
        target_type="APPLICATION",
        target_id=str(app.id),
        new_value_summary=f"Notes: {app.review_notes}"
    )

    await db.commit()
    await db.refresh(app)
    return app

@router.post("/{app_id}/reassign", response_model=schemas.DataCorrectionApplicationOut)
async def reassign_application(
    app_id: int,
    payload: schemas.DataCorrectionReassignRequest,
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    """Reassigns an application to another official department (e.g. from Revenue Officer to Municipality Officer)."""
    stmt = select(models.DataCorrectionApplication).where(models.DataCorrectionApplication.id == app_id)
    result = await db.execute(stmt)
    app = result.scalar_one_or_none()

    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    old_role = app.assigned_role
    app.assigned_role = payload.new_assigned_role

    # Log Audit Trail
    await crud.create_audit_log(
        db=db,
        actor_reference=current_user.officer_reference or current_user.username,
        actor_role=current_user.role,
        action="APPLICATION_REASSIGNED",
        target_type="APPLICATION",
        target_id=str(app.id),
        old_value_summary=f"Assigned Role: {old_role}",
        new_value_summary=f"Assigned Role: {payload.new_assigned_role}"
    )

    await db.commit()
    await db.refresh(app)
    return app

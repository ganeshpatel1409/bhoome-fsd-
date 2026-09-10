from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
import json

from .. import schemas, models, crud, deps, database

router = APIRouter(prefix="/workflows", tags=["workflows"])

@router.post("/correction-requests", response_model=schemas.WorkflowCaseOut)
async def create_correction_request(
    request_data: schemas.WorkflowCaseCreate,
    current_user: models.User = Depends(deps.get_current_active_citizen),
    db: AsyncSession = Depends(database.get_db)
):
    ulpin = request_data.ulpin
    if not ulpin:
        parcels = await crud.get_citizen_parcels(db, current_user.citizen_reference)
        if not parcels:
            raise HTTPException(status_code=400, detail="Citizen has no linked parcels")
        ulpin = parcels[0].ulpin
    
    case = await crud.create_workflow_case(
        db=db,
        ulpin=ulpin,
        case=request_data,
        initiator=current_user
    )
    return case

@router.get("/review-queue", response_model=List[schemas.WorkflowCaseOut])
async def get_review_queue(
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    user_role = current_user.role
    if user_role == "System Admin":
        stmt = select(models.WorkflowCase).where(models.WorkflowCase.status == "PENDING")
    elif user_role in ["Registrar", "Sub-Registrar"]:
        stmt = select(models.WorkflowCase).where(
            models.WorkflowCase.status == "PENDING",
            models.WorkflowCase.assigned_role.in_(["Registrar", "Sub-Registrar"])
        )
    else:
        stmt = select(models.WorkflowCase).where(
            models.WorkflowCase.status == "PENDING",
            models.WorkflowCase.assigned_role == user_role
        )
    result = await db.execute(stmt)
    return result.scalars().all()

@router.post("/{workflow_id}/approve", response_model=schemas.WorkflowCaseOut)
async def approve_workflow(
    workflow_id: int,
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    stmt = select(models.WorkflowCase).where(models.WorkflowCase.id == workflow_id)
    result = await db.execute(stmt)
    workflow = result.scalar_one_or_none()
    
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
        
    if workflow.initiator_reference == current_user.officer_reference:
         raise HTTPException(status_code=403, detail="Cannot approve your own initiated workflow")

    workflow.status = "APPROVED"
    workflow.reviewer_reference = current_user.officer_reference
    
    await crud.create_audit_log(
        db=db,
        actor_reference=current_user.officer_reference,
        actor_role=current_user.role,
        action="WORKFLOW_APPROVED",
        target_type="WORKFLOW",
        target_id=str(workflow.id),
        jurisdiction=current_user.jurisdiction_code
    )
    
    await db.commit()
    await db.refresh(workflow)
    return workflow

@router.post("/{workflow_id}/reject", response_model=schemas.WorkflowCaseOut)
async def reject_workflow(
    workflow_id: int,
    current_user: models.User = Depends(deps.get_current_officer),
    db: AsyncSession = Depends(database.get_db)
):
    stmt = select(models.WorkflowCase).where(models.WorkflowCase.id == workflow_id)
    result = await db.execute(stmt)
    workflow = result.scalar_one_or_none()
    
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
        
    workflow.status = "REJECTED"
    workflow.reviewer_reference = current_user.officer_reference
    
    await crud.create_audit_log(
        db=db,
        actor_reference=current_user.officer_reference,
        actor_role=current_user.role,
        action="WORKFLOW_REJECTED",
        target_type="WORKFLOW",
        target_id=str(workflow.id),
        jurisdiction=current_user.jurisdiction_code
    )
    
    await db.commit()
    await db.refresh(workflow)
    return workflow

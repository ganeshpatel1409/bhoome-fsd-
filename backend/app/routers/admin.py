from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
import uuid
import json

from .. import schemas, models, crud, deps, database

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/audit-logs", response_model=List[schemas.AuditLogOut])
async def get_audit_logs(
    limit: int = 100,
    current_user: models.User = Depends(deps.get_current_admin),
    db: AsyncSession = Depends(database.get_db)
):
    stmt = select(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).limit(limit)
    result = await db.execute(stmt)
    return result.scalars().all()

from ..geometry_utils import get_road_aligned_geometry, get_road_aligned_wkb

@router.post("/parcels", response_model=schemas.ParcelOut)
async def register_parcel(
    parcel_in: schemas.ParcelCreate,
    current_user: models.User = Depends(deps.get_current_admin),
    db: AsyncSession = Depends(database.get_db)
):
    # Check if ULPIN already exists
    existing = await crud.get_parcel_by_ulpin(db, parcel_in.ulpin)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"ULPIN {parcel_in.ulpin} is already registered in the system."
        )

    lon = parcel_in.centroid_lon or 77.5946
    lat = parcel_in.centroid_lat or 12.9716
    geom_wkb = get_road_aligned_wkb(parcel_in.ulpin.strip().upper(), lon, lat)

    parcel_id_val = f"PARCEL-{uuid.uuid4().hex[:6].upper()}"

    new_parcel = models.Parcel(
        ulpin=parcel_in.ulpin.strip().upper(),
        parcel_id=parcel_id_val,
        survey_plot_number=parcel_in.survey_plot_number,
        state=parcel_in.state,
        district=parcel_in.district,
        tehsil=parcel_in.tehsil,
        village_ward=parcel_in.village_ward,
        jurisdiction_code=parcel_in.jurisdiction_code,
        area_sq_m=parcel_in.area_sq_m,
        land_use=parcel_in.land_use,
        centroid_lon=lon,
        centroid_lat=lat,
        geometry=geom_wkb,
        owner_reference=parcel_in.owner_reference,
        linked_citizen_reference=parcel_in.linked_citizen_reference,
        ror_status=parcel_in.ror_status,
        registration_status=parcel_in.registration_status,
        encumbrance_status=parcel_in.encumbrance_status,
        property_tax_status=parcel_in.property_tax_status,
        property_tax_due_amount=parcel_in.property_tax_due_amount,
        building_permission_status=parcel_in.building_permission_status,
        noc_status=parcel_in.noc_status,
        citizen_workflow_status="Clear",
        admin_workflow_status="Clear",
        assigned_officer_reference=current_user.officer_reference or "ADMIN_DEMO_01",
        verification_status=parcel_in.verification_status,
        synthetic_data_notice="Synthetic hackathon demo data. Registered via Admin Portal.",
        record_integrity_token=f"SHA256:{uuid.uuid4().hex[:12]}"
    )

    db.add(new_parcel)

    # Record Audit Event
    await crud.create_audit_log(
        db=db,
        actor_reference=current_user.officer_reference or current_user.username,
        actor_role=current_user.role,
        action="PARCEL_REGISTERED",
        target_type="PARCEL",
        target_id=parcel_in.ulpin.strip().upper(),
        jurisdiction=parcel_in.jurisdiction_code,
        outcome="SUCCESS",
        new_value_summary=f"Registered {parcel_in.ulpin} for owner {parcel_in.owner_reference}"
    )

    await db.commit()
    await db.refresh(new_parcel)
    return new_parcel

@router.get("/universal-parcels")
async def get_universal_parcels(
    current_user: models.User = Depends(deps.get_current_user),
    db: AsyncSession = Depends(database.get_db)
):
    # Universal view returns all parcel records with GeoJSON geometry and full metadata
    stmt = select(models.Parcel)
    result = await db.execute(stmt)
    parcels = result.scalars().all()

    # Also fetch GeoJSON strings
    geom_stmt = select(models.Parcel.ulpin, models.Parcel.geometry.ST_AsGeoJSON().label("geojson"))
    geom_result = await db.execute(geom_stmt)
    geom_map = {row.ulpin: json.loads(row.geojson) if row.geojson else None for row in geom_result}

    output = []
    for p in parcels:
        geom = get_road_aligned_geometry(p.ulpin, p.centroid_lon or 77.5948, p.centroid_lat or 12.9714)

        output.append({
            "id": p.id,
            "ulpin": p.ulpin,
            "parcel_id": p.parcel_id,
            "survey_plot_number": p.survey_plot_number,
            "state": p.state,
            "district": p.district,
            "tehsil": p.tehsil,
            "village_ward": p.village_ward,
            "jurisdiction_code": p.jurisdiction_code,
            "area_sq_m": p.area_sq_m,
            "land_use": p.land_use,
            "centroid_lon": p.centroid_lon,
            "centroid_lat": p.centroid_lat,
            "owner_reference": p.owner_reference,
            "linked_citizen_reference": p.linked_citizen_reference,
            "ror_status": p.ror_status,
            "registration_status": p.registration_status,
            "encumbrance_status": p.encumbrance_status,
            "property_tax_status": p.property_tax_status,
            "property_tax_due_amount": p.property_tax_due_amount,
            "building_permission_status": p.building_permission_status,
            "noc_status": p.noc_status,
            "verification_status": p.verification_status,
            "geometry": geom
        })
    return output

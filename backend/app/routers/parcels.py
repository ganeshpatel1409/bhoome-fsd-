from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
import json

from .. import schemas, models, crud, deps, database

router = APIRouter(prefix="/parcels", tags=["parcels"])

@router.get("", response_model=List[schemas.ParcelOut])
async def get_parcels(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=100),
    current_user: models.User = Depends(deps.get_current_user),
    db: AsyncSession = Depends(database.get_db)
):
    if current_user.role == "Citizen":
        # Citizen can only see their own parcels
        parcels = await crud.get_citizen_parcels(db, current_user.citizen_reference)
        return parcels[skip: skip+limit]
    
    # Officers can see parcels in their jurisdiction (simplified)
    # Admin can see all
    if current_user.role == "System Admin":
        stmt = select(models.Parcel).offset(skip).limit(limit)
        result = await db.execute(stmt)
        return result.scalars().all()
    
    if current_user.jurisdiction_code:
        parcels = await crud.get_parcels_by_jurisdiction(db, current_user.jurisdiction_code)
        return parcels[skip: skip+limit]
    
    return []

@router.get("/{ulpin}", response_model=schemas.ParcelOut)
async def get_parcel(
    ulpin: str,
    current_user: models.User = Depends(deps.get_current_user),
    db: AsyncSession = Depends(database.get_db)
):
    parcel = await crud.get_parcel_by_ulpin(db, ulpin)
    if not parcel:
        raise HTTPException(status_code=404, detail="Parcel not found")
        
    # Authorization checks
    if current_user.role == "Citizen":
        if parcel.linked_citizen_reference != current_user.citizen_reference:
            raise HTTPException(status_code=403, detail="Forbidden")
    elif current_user.role != "System Admin":
        if parcel.jurisdiction_code != current_user.jurisdiction_code:
            raise HTTPException(status_code=403, detail="Forbidden")

    # Add audit log for sensitive view
    if current_user.role in ["Revenue Officer", "Surveyor", "Registrar", "Municipality Officer"]:
        await crud.create_audit_log(
            db=db,
            actor_reference=current_user.officer_reference,
            actor_role=current_user.role,
            action="PARCEL_VIEWED",
            target_type="PARCEL",
            target_id=ulpin,
            jurisdiction=current_user.jurisdiction_code
        )

    return parcel

from ..geometry_utils import get_road_aligned_geometry

@router.get("/geometry/all")
async def get_all_parcel_geometries(
    current_user: models.User = Depends(deps.get_current_user),
    db: AsyncSession = Depends(database.get_db)
):
    stmt = select(models.Parcel.ulpin, models.Parcel.centroid_lon, models.Parcel.centroid_lat)
    result = await db.execute(stmt)
    
    seen_plot_ids = set()
    features = []
    for row in result:
        ulpin = row.ulpin
        geometry = get_road_aligned_geometry(ulpin, row.centroid_lon or 77.5948, row.centroid_lat or 12.9714)
        
        # Deduplicate overlapping background geometry features
        coords_str = str(geometry.get("coordinates"))
        if coords_str not in seen_plot_ids:
            seen_plot_ids.add(coords_str)
            features.append({
                "type": "Feature",
                "id": ulpin,
                "properties": {
                    "ulpin": ulpin
                },
                "geometry": geometry
            })
            
    return {
        "type": "FeatureCollection",
        "features": features
    }

@router.get("/{ulpin}/geometry")
async def get_parcel_geometry(
    ulpin: str,
    current_user: models.User = Depends(deps.get_current_user),
    db: AsyncSession = Depends(database.get_db)
):
    parcel = await crud.get_parcel_by_ulpin(db, ulpin)
    lon = parcel.centroid_lon if parcel else 77.5948
    lat = parcel.centroid_lat if parcel else 12.9714

    geometry = get_road_aligned_geometry(ulpin, lon, lat)
    return geometry

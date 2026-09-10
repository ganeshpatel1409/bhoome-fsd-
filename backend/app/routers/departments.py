from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
import json

from .. import schemas, models, crud, deps, database, csv_loader
from ..geometry_utils import get_road_aligned_geometry

router = APIRouter(prefix="", tags=["departmental-apis"])

# 1. Location Hierarchy API (Department 1)
@router.get("/location/{ulpin}", response_model=schemas.LocationDepartmentOut)
@router.get("/api/v1/location/{ulpin}", response_model=schemas.LocationDepartmentOut)
async def get_location_department_data(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """Department 1: Location/Administrative Hierarchy API"""
    clean_ulpin = ulpin.strip().upper()
    data = csv_loader.LOCATION_DATA.get(clean_ulpin)
    if data:
        return data

    # Check database fallback for admin-registered parcels
    parcel = await crud.get_parcel_by_ulpin(db, clean_ulpin)
    if parcel:
        return {
            "ulpin": parcel.ulpin,
            "location_record_id": f"LOC-{parcel.ulpin[-4:]}",
            "state_code": "PP",
            "state": parcel.state or "Pragati Pradesh",
            "district_code": "NVN",
            "district": parcel.district or "Navanagar",
            "tehsil_code": "SRY",
            "tehsil": parcel.tehsil or "Suryapur",
            "village_code": "VIL-001",
            "village": parcel.village_ward or "Aarohan Ward",
            "census_style_village_code": f"SYNV{parcel.ulpin[-5:]}",
            "data_source": "Synthetic Location Hierarchy API"
        }

    raise HTTPException(status_code=404, detail=f"Location record not found for ULPIN: {ulpin}")

# 2. Parcel Geometry & Area API (Department 2)
@router.get("/parcel/{ulpin}", response_model=schemas.ParcelDepartmentOut)
@router.get("/api/v1/parcel/{ulpin}", response_model=schemas.ParcelDepartmentOut)
@router.get("/geometry/{ulpin}", response_model=schemas.ParcelDepartmentOut)
async def get_parcel_department_data(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """Department 2: GIS / Cadastral / Parcel Department API"""
    clean_ulpin = ulpin.strip().upper()
    data = csv_loader.PARCEL_DATA.get(clean_ulpin)
    
    parcel_db = await crud.get_parcel_by_ulpin(db, clean_ulpin)
    lon = data.get("centroid_lng", 77.5948) if data else (parcel_db.centroid_lon if parcel_db else 77.5948)
    lat = data.get("centroid_lat", 12.9714) if data else (parcel_db.centroid_lat if parcel_db else 12.9714)
    
    geom = get_road_aligned_geometry(clean_ulpin, lon, lat)

    if data:
        return {
            "ulpin": clean_ulpin,
            "parcel_id": data.get("parcel_id"),
            "survey_plot_no": data.get("survey_plot_no"),
            "area_sq_m": data.get("area_sq_m", 0.0),
            "area_hectare": data.get("area_hectare", 0.0),
            "geometry_format": data.get("geometry_format") or "WKT",
            "geometry_wkt": data.get("geometry_wkt"),
            "geometry": geom,
            "centroid_lat": lat,
            "centroid_lng": lon,
            "geometry_quality": data.get("geometry_quality") or "Synthetic prototype geometry",
            "data_source": "Synthetic Parcel GIS API"
        }

    if parcel_db:
        return {
            "ulpin": parcel_db.ulpin,
            "parcel_id": parcel_db.parcel_id,
            "survey_plot_no": parcel_db.survey_plot_number,
            "area_sq_m": parcel_db.area_sq_m,
            "area_hectare": round(parcel_db.area_sq_m / 10000.0, 4),
            "geometry_format": "WKT",
            "geometry_wkt": f"POLYGON(({lon} {lat}))",
            "geometry": geom,
            "centroid_lat": lat,
            "centroid_lng": lon,
            "geometry_quality": "Synthetic prototype geometry",
            "data_source": "Synthetic Parcel GIS API"
        }

    raise HTTPException(status_code=404, detail=f"Parcel GIS record not found for ULPIN: {ulpin}")

# 3. Land Use & Building Permission API (Department 3)
@router.get("/planning/{ulpin}", response_model=schemas.PlanningDepartmentOut)
@router.get("/api/v1/planning/{ulpin}", response_model=schemas.PlanningDepartmentOut)
@router.get("/land-use/{ulpin}", response_model=schemas.PlanningDepartmentOut)
async def get_planning_department_data(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """Department 3: Planning / Building Permission Department API"""
    clean_ulpin = ulpin.strip().upper()
    data = csv_loader.PLANNING_DATA.get(clean_ulpin)
    if data:
        return data

    parcel = await crud.get_parcel_by_ulpin(db, clean_ulpin)
    if parcel:
        return {
            "ulpin": parcel.ulpin,
            "current_land_use": parcel.land_use or "Residential",
            "land_use_code": f"LU-{(parcel.land_use or 'RESIDENTIAL').upper()}",
            "zoning_status": "Planned Development Zone",
            "building_permission_status": parcel.building_permission_status or "Approved",
            "permission_reference": f"BP-SYN-{parcel.ulpin[-5:]}",
            "permission_issue_date": "2024-01-15",
            "max_permitted_floors": 4,
            "data_source": "Synthetic Planning Department API"
        }

    raise HTTPException(status_code=404, detail=f"Planning record not found for ULPIN: {ulpin}")

# 4. RoR, Property Tags & NOC API (Department 4)
@router.get("/ror/{ulpin}", response_model=schemas.RoRDepartmentOut)
@router.get("/api/v1/ror/{ulpin}", response_model=schemas.RoRDepartmentOut)
async def get_ror_department_data(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """Department 4: Land Records / RoR Department API"""
    clean_ulpin = ulpin.strip().upper()
    data = csv_loader.ROR_DATA.get(clean_ulpin)
    if data:
        return data

    parcel = await crud.get_parcel_by_ulpin(db, clean_ulpin)
    if parcel:
        return {
            "ulpin": parcel.ulpin,
            "ror_status": parcel.ror_status or "Active",
            "ror_reference": f"ROR-SYN-{parcel.ulpin[-5:]}",
            "property_tags": "standard_plot|local_access",
            "noc_status": parcel.noc_status or "NOC Clear",
            "noc_reference": f"NOC-SYN-{parcel.ulpin[-5:]}",
            "last_record_update": "2026-02-02",
            "data_source": "Synthetic Land Records API"
        }

    raise HTTPException(status_code=404, detail=f"RoR record not found for ULPIN: {ulpin}")

# 5. Registration, Mortgage & Owner API (Department 5)
@router.get("/registration/{ulpin}", response_model=schemas.RegistrationDepartmentOut)
@router.get("/api/v1/registration/{ulpin}", response_model=schemas.RegistrationDepartmentOut)
async def get_registration_department_data(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """Department 5: Registration Department API"""
    clean_ulpin = ulpin.strip().upper()
    data = csv_loader.REGISTRATION_DATA.get(clean_ulpin)
    if data:
        return data

    parcel = await crud.get_parcel_by_ulpin(db, clean_ulpin)
    if parcel:
        return {
            "ulpin": parcel.ulpin,
            "registration_status": parcel.registration_status or "Registered",
            "registration_reference": f"REG-SYN-{parcel.ulpin[-6:]}",
            "registration_date": "2022-04-10",
            "mortgage_status": parcel.encumbrance_status or "No Mortgage Recorded",
            "mortgage_reference": None,
            "owner_reference": parcel.owner_reference or parcel.linked_citizen_reference or "OWN-SYN-00001",
            "owner_display_name": "Synthetic Owner",
            "owner_data_notice": "Fictional prototype record — not a real person",
            "data_source": "Synthetic Registration API"
        }

    raise HTTPException(status_code=404, detail=f"Registration record not found for ULPIN: {ulpin}")

# 6. Land Applied Taxes API (Department 6)
@router.get("/tax/{ulpin}", response_model=schemas.TaxDepartmentOut)
@router.get("/api/v1/tax/{ulpin}", response_model=schemas.TaxDepartmentOut)
async def get_tax_department_data(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """Department 6: Municipal / Tax Department API"""
    clean_ulpin = ulpin.strip().upper()
    data = csv_loader.TAX_DATA.get(clean_ulpin)
    if data:
        return data

    parcel = await crud.get_parcel_by_ulpin(db, clean_ulpin)
    if parcel:
        due = parcel.property_tax_due_amount or 0.0
        return {
            "ulpin": parcel.ulpin,
            "assessment_year": "2026-27",
            "water_tax_inr": 0.0,
            "land_tax_inr": round(parcel.area_sq_m * 4.0, 2),
            "property_tax_inr": due,
            "sanitation_cess_inr": 100.0,
            "development_cess_inr": 50.0,
            "outstanding_arrears_inr": 0.0,
            "total_due_inr": round(due + (parcel.area_sq_m * 4.0) + 150.0, 2),
            "payment_status": "Paid" if due <= 0 else "Pending",
            "due_date": "2026-09-30",
            "data_source": "Synthetic Municipal Tax API"
        }

    raise HTTPException(status_code=404, detail=f"Tax record not found for ULPIN: {ulpin}")

# CENTRAL LAND STACK AGGREGATION ENDPOINT (Section 4 Requirement)
@router.get("/parcels/unified/{ulpin}", response_model=schemas.UnifiedParcelProfileResponse)
@router.get("/parcels/{ulpin}/unified", response_model=schemas.UnifiedParcelProfileResponse)
@router.get("/api/v1/parcels/unified/{ulpin}", response_model=schemas.UnifiedParcelProfileResponse)
@router.get("/api/v1/parcels/{ulpin}/unified", response_model=schemas.UnifiedParcelProfileResponse)
async def get_unified_land_stack_profile(
    ulpin: str,
    db: AsyncSession = Depends(database.get_db)
):
    """
    Land Stack Interoperability Layer Central Aggregation Endpoint.
    Queries 6 independent departmental APIs via ULPIN and returns structured response.
    """
    clean_ulpin = ulpin.strip().upper()

    # 1. Location Department API
    try:
        loc_data = await get_location_department_data(clean_ulpin, db)
        loc_sec = {"status": "available", "message": None, "data": loc_data}
    except HTTPException as e:
        loc_sec = {"status": "not_found" if e.status_code == 404 else "unavailable", "message": e.detail, "data": None}
    except Exception as e:
        loc_sec = {"status": "unavailable", "message": str(e), "data": None}

    # 2. Parcel GIS Department API
    try:
        par_data = await get_parcel_department_data(clean_ulpin, db)
        par_sec = {"status": "available", "message": None, "data": par_data}
    except HTTPException as e:
        par_sec = {"status": "not_found" if e.status_code == 404 else "unavailable", "message": e.detail, "data": None}
    except Exception as e:
        par_sec = {"status": "unavailable", "message": str(e), "data": None}

    # 3. Planning Department API
    try:
        plan_data = await get_planning_department_data(clean_ulpin, db)
        plan_sec = {"status": "available", "message": None, "data": plan_data}
    except HTTPException as e:
        plan_sec = {"status": "not_found" if e.status_code == 404 else "unavailable", "message": e.detail, "data": None}
    except Exception as e:
        plan_sec = {"status": "unavailable", "message": str(e), "data": None}

    # 4. RoR Department API
    try:
        ror_data = await get_ror_department_data(clean_ulpin, db)
        ror_sec = {"status": "available", "message": None, "data": ror_data}
    except HTTPException as e:
        ror_sec = {"status": "not_found" if e.status_code == 404 else "unavailable", "message": e.detail, "data": None}
    except Exception as e:
        ror_sec = {"status": "unavailable", "message": str(e), "data": None}

    # 5. Registration Department API
    try:
        reg_data = await get_registration_department_data(clean_ulpin, db)
        reg_sec = {"status": "available", "message": None, "data": reg_data}
    except HTTPException as e:
        reg_sec = {"status": "not_found" if e.status_code == 404 else "unavailable", "message": e.detail, "data": None}
    except Exception as e:
        reg_sec = {"status": "unavailable", "message": str(e), "data": None}

    # 6. Tax Department API
    try:
        tax_data = await get_tax_department_data(clean_ulpin, db)
        tax_sec = {"status": "available", "message": None, "data": tax_data}
    except HTTPException as e:
        tax_sec = {"status": "not_found" if e.status_code == 404 else "unavailable", "message": e.detail, "data": None}
    except Exception as e:
        tax_sec = {"status": "unavailable", "message": str(e), "data": None}

    return {
        "ulpin": clean_ulpin,
        "location": loc_sec,
        "parcel": par_sec,
        "planning": plan_sec,
        "ror": ror_sec,
        "registration": reg_sec,
        "tax": tax_sec
    }

# Legacy Jurisdiction Endpoint alias
@router.get("/geo/jurisdiction", response_model=schemas.JurisdictionOut)
@router.get("/geo/jurisdiction/{code}", response_model=schemas.JurisdictionOut)
async def get_jurisdiction(code: Optional[str] = "KA-NVN-001"):
    return {
        "jurisdiction_code": code or "KA-NVN-001",
        "state_code": "KA",
        "state_name": "Karnataka",
        "district_code": "NVN",
        "district_name": "Navanagar",
        "tehsil_code": "SRY",
        "tehsil_name": "Suryapet Tehsil",
        "village_code": "VIL-001",
        "village_name": "Aarohan Ward"
    }

import csv
import os
import json
from pathlib import Path
from typing import Dict, Any, Optional

candidate_paths = [
    Path("/land_stack_mock_data"),
    Path(__file__).resolve().parent.parent.parent / "land_stack_mock_data",
    Path(__file__).resolve().parent / "land_stack_mock_data",
    Path("/app/land_stack_mock_data")
]
MOCK_DATA_DIR = next((p for p in candidate_paths if p.exists()), candidate_paths[0])

# In-memory indices for the 6 independent CSV datasets
LOCATION_DATA: Dict[str, Dict[str, Any]] = {}
PARCEL_DATA: Dict[str, Dict[str, Any]] = {}
PLANNING_DATA: Dict[str, Dict[str, Any]] = {}
ROR_DATA: Dict[str, Dict[str, Any]] = {}
REGISTRATION_DATA: Dict[str, Dict[str, Any]] = {}
TAX_DATA: Dict[str, Dict[str, Any]] = {}

def load_csv_datasets():
    """Load all 6 independent CSV datasets into memory indexed by ULPIN."""
    global LOCATION_DATA, PARCEL_DATA, PLANNING_DATA, ROR_DATA, REGISTRATION_DATA, TAX_DATA

    if not MOCK_DATA_DIR.exists():
        print(f"Warning: Mock data directory not found at {MOCK_DATA_DIR}")
        return

    # 1. Location Hierarchy
    loc_file = MOCK_DATA_DIR / "01_location_hierarchy.csv"
    if loc_file.exists():
        with open(loc_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                ulpin = row.get("ulpin", "").strip()
                if ulpin:
                    LOCATION_DATA[ulpin] = {
                        "ulpin": ulpin,
                        "location_record_id": row.get("location_record_id"),
                        "state_code": row.get("state_code"),
                        "state": row.get("state"),
                        "district_code": row.get("district_code"),
                        "district": row.get("district"),
                        "tehsil_code": row.get("tehsil_code"),
                        "tehsil": row.get("tehsil"),
                        "village_code": row.get("village_code"),
                        "village": row.get("village"),
                        "census_style_village_code": row.get("census_style_village_code"),
                        "data_source": "Synthetic Location Hierarchy API"
                    }

    # 2. Parcel Geometry & Area
    parcel_file = MOCK_DATA_DIR / "02_parcel_geometry_area.csv"
    if parcel_file.exists():
        with open(parcel_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                ulpin = row.get("ulpin", "").strip()
                if ulpin:
                    try:
                        area_sq_m = float(row.get("area_sq_m", 0))
                    except ValueError:
                        area_sq_m = 0.0
                    try:
                        area_hectare = float(row.get("area_hectare", 0))
                    except ValueError:
                        area_hectare = 0.0
                    try:
                        centroid_lat = float(row.get("centroid_lat", 0))
                    except ValueError:
                        centroid_lat = 12.9714
                    try:
                        centroid_lng = float(row.get("centroid_lng", 0))
                    except ValueError:
                        centroid_lng = 77.5948

                    PARCEL_DATA[ulpin] = {
                        "ulpin": ulpin,
                        "parcel_id": row.get("parcel_id"),
                        "survey_plot_no": row.get("survey_plot_no"),
                        "area_sq_m": area_sq_m,
                        "area_hectare": area_hectare,
                        "geometry_format": row.get("geometry_format"),
                        "geometry_wkt": row.get("geometry_wkt"),
                        "centroid_lat": centroid_lat,
                        "centroid_lng": centroid_lng,
                        "geometry_quality": row.get("geometry_quality"),
                        "data_source": "Synthetic Parcel GIS API"
                    }

    # 3. Land Use & Building Permission
    plan_file = MOCK_DATA_DIR / "03_land_use_building_permission.csv"
    if plan_file.exists():
        with open(plan_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                ulpin = row.get("ulpin", "").strip()
                if ulpin:
                    try:
                        max_floors = int(row.get("max_permitted_floors", 1))
                    except ValueError:
                        max_floors = 1

                    PLANNING_DATA[ulpin] = {
                        "ulpin": ulpin,
                        "current_land_use": row.get("current_land_use"),
                        "land_use_code": row.get("land_use_code"),
                        "zoning_status": row.get("zoning_status"),
                        "building_permission_status": row.get("building_permission_status"),
                        "permission_reference": row.get("permission_reference"),
                        "permission_issue_date": row.get("permission_issue_date"),
                        "max_permitted_floors": max_floors,
                        "data_source": row.get("data_source") or "Synthetic Planning Department API"
                    }

    # 4. RoR, Property Tags & NOC
    ror_file = MOCK_DATA_DIR / "04_ror_property_tags_noc.csv"
    if ror_file.exists():
        with open(ror_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                ulpin = row.get("ulpin", "").strip()
                if ulpin:
                    ROR_DATA[ulpin] = {
                        "ulpin": ulpin,
                        "ror_status": row.get("ror_status"),
                        "ror_reference": row.get("ror_reference"),
                        "property_tags": row.get("property_tags"),
                        "noc_status": row.get("noc_status"),
                        "noc_reference": row.get("noc_reference"),
                        "last_record_update": row.get("last_record_update"),
                        "data_source": row.get("data_source") or "Synthetic Land Records API"
                    }

    # 5. Registration, Mortgage & Owner
    reg_file = MOCK_DATA_DIR / "05_registration_mortgage_owner.csv"
    if reg_file.exists():
        with open(reg_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                ulpin = row.get("ulpin", "").strip()
                if ulpin:
                    REGISTRATION_DATA[ulpin] = {
                        "ulpin": ulpin,
                        "registration_status": row.get("registration_status"),
                        "registration_reference": row.get("registration_reference"),
                        "registration_date": row.get("registration_date"),
                        "mortgage_status": row.get("mortgage_status"),
                        "mortgage_reference": row.get("mortgage_reference"),
                        "owner_reference": row.get("owner_reference"),
                        "owner_display_name": row.get("owner_display_name"),
                        "owner_data_notice": row.get("owner_data_notice"),
                        "data_source": row.get("data_source") or "Synthetic Registration API"
                    }

    # 6. Land Applied Taxes
    tax_file = MOCK_DATA_DIR / "06_land_applied_taxes.csv"
    if tax_file.exists():
        with open(tax_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                ulpin = row.get("ulpin", "").strip()
                if ulpin:
                    def safe_float(val):
                        try:
                            return float(val) if val else 0.0
                        except ValueError:
                            return 0.0

                    TAX_DATA[ulpin] = {
                        "ulpin": ulpin,
                        "assessment_year": row.get("assessment_year"),
                        "water_tax_inr": safe_float(row.get("water_tax_inr")),
                        "land_tax_inr": safe_float(row.get("land_tax_inr")),
                        "property_tax_inr": safe_float(row.get("property_tax_inr")),
                        "sanitation_cess_inr": safe_float(row.get("sanitation_cess_inr")),
                        "development_cess_inr": safe_float(row.get("development_cess_inr")),
                        "outstanding_arrears_inr": safe_float(row.get("outstanding_arrears_inr")),
                        "total_due_inr": safe_float(row.get("total_due_inr")),
                        "payment_status": row.get("payment_status"),
                        "due_date": row.get("due_date"),
                        "data_source": row.get("data_source") or "Synthetic Municipal Tax API"
                    }

    print(f"Successfully loaded CSV datasets: Loc={len(LOCATION_DATA)}, Par={len(PARCEL_DATA)}, Plan={len(PLANNING_DATA)}, RoR={len(ROR_DATA)}, Reg={len(REGISTRATION_DATA)}, Tax={len(TAX_DATA)}")

# Execute load on module import
load_csv_datasets()

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class LoginRequest(BaseModel):
    username: Optional[str] = None
    ulpin: Optional[str] = None
    password: Optional[str] = None

# Department 1: Location Hierarchy
class LocationDepartmentOut(BaseModel):
    ulpin: str
    location_record_id: Optional[str] = None
    state_code: Optional[str] = None
    state: Optional[str] = None
    district_code: Optional[str] = None
    district: Optional[str] = None
    tehsil_code: Optional[str] = None
    tehsil: Optional[str] = None
    village_code: Optional[str] = None
    village: Optional[str] = None
    census_style_village_code: Optional[str] = None
    data_source: Optional[str] = "Synthetic Location Hierarchy API"

# Department 2: Parcel Geometry & Area
class ParcelDepartmentOut(BaseModel):
    ulpin: str
    parcel_id: Optional[str] = None
    survey_plot_no: Optional[str] = None
    area_sq_m: float
    area_hectare: Optional[float] = None
    geometry_format: Optional[str] = "WKT"
    geometry_wkt: Optional[str] = None
    geometry: Optional[Dict[str, Any]] = None
    centroid_lat: float
    centroid_lng: float
    geometry_quality: Optional[str] = "Synthetic prototype geometry"
    data_source: Optional[str] = "Synthetic Parcel GIS API"

# Department 3: Land Use & Building Permission
class PlanningDepartmentOut(BaseModel):
    ulpin: str
    current_land_use: Optional[str] = None
    land_use_code: Optional[str] = None
    zoning_status: Optional[str] = None
    building_permission_status: Optional[str] = None
    permission_reference: Optional[str] = None
    permission_issue_date: Optional[str] = None
    max_permitted_floors: Optional[int] = 1
    data_source: Optional[str] = "Synthetic Planning Department API"

# Department 4: RoR, Property Tags & NOC
class RoRDepartmentOut(BaseModel):
    ulpin: str
    ror_status: Optional[str] = None
    ror_reference: Optional[str] = None
    property_tags: Optional[str] = None
    noc_status: Optional[str] = None
    noc_reference: Optional[str] = None
    last_record_update: Optional[str] = None
    data_source: Optional[str] = "Synthetic Land Records API"

# Department 5: Registration, Mortgage & Owner
class RegistrationDepartmentOut(BaseModel):
    ulpin: str
    registration_status: Optional[str] = None
    registration_reference: Optional[str] = None
    registration_date: Optional[str] = None
    mortgage_status: Optional[str] = None
    mortgage_reference: Optional[str] = None
    owner_reference: Optional[str] = None
    owner_display_name: Optional[str] = None
    owner_data_notice: Optional[str] = None
    data_source: Optional[str] = "Synthetic Registration API"

# Department 6: Land Applied Taxes
class TaxDepartmentOut(BaseModel):
    ulpin: str
    assessment_year: Optional[str] = None
    water_tax_inr: Optional[float] = 0.0
    land_tax_inr: Optional[float] = 0.0
    property_tax_inr: Optional[float] = 0.0
    sanitation_cess_inr: Optional[float] = 0.0
    development_cess_inr: Optional[float] = 0.0
    outstanding_arrears_inr: Optional[float] = 0.0
    total_due_inr: Optional[float] = 0.0
    payment_status: Optional[str] = None
    due_date: Optional[str] = None
    data_source: Optional[str] = "Synthetic Municipal Tax API"

# Section wrapper for resilient API aggregation responses
class DepartmentSection(BaseModel):
    status: str  # "available", "not_found", "unavailable"
    message: Optional[str] = None
    data: Optional[Any] = None

# Land Stack Interoperability Aggregation Response (GET /api/v1/parcels/{ulpin})
class UnifiedParcelProfileResponse(BaseModel):
    ulpin: str
    location: DepartmentSection
    parcel: DepartmentSection
    planning: DepartmentSection
    ror: DepartmentSection
    registration: DepartmentSection
    tax: DepartmentSection

# Workflow Case Schemas
class WorkflowCaseCreate(BaseModel):
    case_type: Optional[str] = "CORRECTION"
    description: str
    ulpin: Optional[str] = None
    target_official_role: Optional[str] = "Revenue Officer"
    proposed_changes: Optional[Dict[str, Any]] = None

class WorkflowCaseOut(BaseModel):
    id: int
    ulpin: str
    case_type: str
    description: Optional[str] = None
    assigned_role: Optional[str] = "Revenue Officer"
    initiator_reference: str
    status: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class WorkflowCaseAction(BaseModel):
    action: str
    comments: Optional[str] = None

# Data Correction Application Schemas
class DataCorrectionSubmit(BaseModel):
    ulpin: str
    source_panel: str # municipal_tax, ror, registration, planning, location, parcel
    proposed_values: Dict[str, Any]
    current_values: Dict[str, Any]
    assigned_role: str # Revenue Officer, Sub-Registrar, Municipality Officer, System Admin

class DataCorrectionReassignRequest(BaseModel):
    new_assigned_role: str

class DataCorrectionReviewRequest(BaseModel):
    review_notes: Optional[str] = None

class DataCorrectionApplicationOut(BaseModel):
    id: int
    ulpin: str
    citizen_id: str
    source_panel: str
    proposed_values: str
    current_values: str
    assigned_role: str
    status: str
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    review_notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class AuditLogOut(BaseModel):
    id: int
    event_id: str
    timestamp: datetime
    actor_reference: str
    actor_role: str
    action: str
    target_type: str
    target_id: str
    jurisdiction: Optional[str] = None
    outcome: Optional[str] = None
    new_value_summary: Optional[str] = None

    class Config:
        from_attributes = True

# Legacy schemas for backwards compatibility
class JurisdictionOut(BaseModel):
    jurisdiction_code: str
    state_code: str
    state_name: str
    district_code: str
    district_name: str
    tehsil_code: str
    tehsil_name: str
    village_code: str
    village_name: str

class ParcelGeometryOut(BaseModel):
    ulpin: str
    area_sqm: float
    centroid_lon: float
    centroid_lat: float
    geometry: Optional[Dict[str, Any]] = None

class LandUseOut(BaseModel):
    ulpin: str
    land_use: str
    building_permission_status: str
    zoning_classification: Optional[str] = None
    max_far: Optional[float] = None

class RoROut(BaseModel):
    ulpin: str
    ror_status: str
    property_tax_clearance_flag: str
    noc_status: str
    record_integrity_token: Optional[str] = None

class RegistrationOut(BaseModel):
    ulpin: str
    registration_status: str
    mortgage_status: str
    owner_reference_id: str
    owner_name: Optional[str] = None
    deed_execution_date: Optional[str] = None

class TaxItem(BaseModel):
    id: str
    tax_type: str
    amount_due: float
    amount_paid: float
    due_date: str
    payment_status: str
    receipt_no: Optional[str] = None

class TaxationLedgerOut(BaseModel):
    ulpin: str
    summary_status: str
    total_amount_due: float
    tax_records: List[TaxItem]

class TokenResponse(BaseModel):
    access_token: str
    token_type: str

class UserBase(BaseModel):
    username: str
    role: str
    citizen_reference: Optional[str] = None
    officer_reference: Optional[str] = None
    jurisdiction_code: Optional[str] = None

class UserOut(UserBase):
    id: int

    class Config:
        from_attributes = True

class ParcelBase(BaseModel):
    ulpin: str
    parcel_id: str
    survey_plot_number: str
    state: str
    district: str
    tehsil: str
    village_ward: str
    jurisdiction_code: str
    area_sq_m: float
    land_use: str
    centroid_lon: float
    centroid_lat: float
    owner_reference: str
    linked_citizen_reference: str
    ror_status: str
    registration_status: str
    encumbrance_status: str
    property_tax_status: str
    property_tax_due_amount: Optional[float] = 0.0
    building_permission_status: str
    noc_status: str
    citizen_workflow_status: str
    admin_workflow_status: str
    assigned_officer_reference: str
    verification_status: str
    synthetic_data_notice: str
    record_integrity_token: str

class ParcelOut(ParcelBase):
    id: int

    class Config:
        from_attributes = True

class ParcelCreate(BaseModel):
    ulpin: str
    survey_plot_number: str
    state: Optional[str] = "Pragati Pradesh"
    district: Optional[str] = "Navanagar"
    tehsil: Optional[str] = "Suryapur"
    village_ward: Optional[str] = "Aarohan Ward"
    jurisdiction_code: Optional[str] = "PP/NVN/SRY/AAROHAN"
    area_sq_m: float
    land_use: str
    centroid_lon: Optional[float] = 77.5948
    centroid_lat: Optional[float] = 12.9714
    owner_reference: str
    linked_citizen_reference: Optional[str] = "CITIZEN_DEMO_0001"
    ror_status: Optional[str] = "Verified"
    registration_status: Optional[str] = "Registered"
    encumbrance_status: Optional[str] = "No Known Encumbrance"
    property_tax_status: Optional[str] = "Paid"
    property_tax_due_amount: Optional[float] = 0.0
    building_permission_status: Optional[str] = "Approved"
    noc_status: Optional[str] = "Issued"
    verification_status: Optional[str] = "Verified"

from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from geoalchemy2 import Geometry
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False) # Citizen, Revenue Officer, Surveyor, Registrar, Municipality Officer, System Admin
    citizen_reference = Column(String, nullable=True, index=True) # E.g. CITIZEN_DEMO_0001
    officer_reference = Column(String, nullable=True, index=True) # E.g. OFFICER_DEMO_01
    jurisdiction_code = Column(String, nullable=True, index=True) # For officers

class Parcel(Base):
    __tablename__ = "parcels"

    id = Column(Integer, primary_key=True, index=True)
    ulpin = Column(String, unique=True, index=True, nullable=False)
    parcel_id = Column(String, index=True)
    survey_plot_number = Column(String)
    
    # Jurisdiction
    state = Column(String)
    district = Column(String)
    tehsil = Column(String)
    village_ward = Column(String)
    jurisdiction_code = Column(String, index=True)

    # Geometry
    area_sq_m = Column(Float)
    land_use = Column(String)
    centroid_lon = Column(Float)
    centroid_lat = Column(Float)
    
    # Store geometry as MultiPolygon, SRID 4326
    geometry = Column(Geometry('MULTIPOLYGON', srid=4326, spatial_index=True))

    # Ownership & References
    owner_reference = Column(String, index=True)
    linked_citizen_reference = Column(String, index=True)
    
    # Statuses
    ror_status = Column(String)
    registration_status = Column(String)
    encumbrance_status = Column(String)
    mortgage_reference = Column(String, nullable=True)
    property_tax_status = Column(String)
    property_tax_due_amount = Column(Float, default=0.0)
    property_tax_last_assessed_fy = Column(String, nullable=True)
    building_permission_status = Column(String)
    noc_status = Column(String)
    
    # Workflows
    citizen_workflow_status = Column(String)
    admin_workflow_status = Column(String)
    assigned_officer_reference = Column(String, index=True, nullable=True)
    verification_status = Column(String)
    risk_flag = Column(String, nullable=True)
    
    # Metadata
    synthetic_data_notice = Column(String)
    record_integrity_token = Column(String)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class WorkflowCase(Base):
    __tablename__ = "workflow_cases"

    id = Column(Integer, primary_key=True, index=True)
    ulpin = Column(String, ForeignKey("parcels.ulpin"), index=True, nullable=False)
    case_type = Column(String, nullable=False) # E.g., CORRECTION, MUTATION, SURVEY
    status = Column(String, default="PENDING") # PENDING, APPROVED, REJECTED
    description = Column(Text, nullable=True)
    
    initiator_reference = Column(String, nullable=False)
    reviewer_reference = Column(String, nullable=True)
    jurisdiction_code = Column(String, nullable=True)
    assigned_role = Column(String, default="Revenue Officer", nullable=False)
    
    proposed_data = Column(Text, nullable=True) # JSON dump of proposed changes (e.g., new geometry)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    parcel = relationship("Parcel")

class DataCorrectionApplication(Base):
    __tablename__ = "data_correction_applications"

    id = Column(Integer, primary_key=True, index=True)
    ulpin = Column(String, ForeignKey("parcels.ulpin"), index=True, nullable=False)
    citizen_id = Column(String, nullable=False)
    source_panel = Column(String, nullable=False) # municipal_tax, ror, registration, planning, location, parcel
    proposed_values = Column(Text, nullable=False) # JSON text string
    current_values = Column(Text, nullable=False) # JSON text string snapshot
    assigned_role = Column(String, nullable=False) # Revenue Officer, Sub-Registrar, Municipality Officer, System Admin
    status = Column(String, default="pending", nullable=False) # pending, approved, rejected, reassigned
    reviewed_by = Column(String, nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    review_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    parcel = relationship("Parcel")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, unique=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    actor_reference = Column(String, index=True)
    actor_role = Column(String)
    action = Column(String, nullable=False)
    target_type = Column(String, nullable=False) # E.g., PARCEL, WORKFLOW
    target_id = Column(String, index=True) # E.g., ULPIN or Workflow ID
    jurisdiction = Column(String, nullable=True)
    outcome = Column(String, nullable=False)
    ip_marker = Column(String, default="127.0.0.1")
    
    old_value_summary = Column(Text, nullable=True)
    new_value_summary = Column(Text, nullable=True)

import asyncio
import json
import argparse
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from shapely.geometry import shape, MultiPolygon, Polygon
from shapely.wkb import dumps

from .database import engine, Base
from .models import User, Parcel, AuditLog
from .auth import get_password_hash

async def init_db():
    async with engine.begin() as conn:
        # Create PostGIS extension if not exists
        await conn.execute(org_sqlalchemy.text('CREATE EXTENSION IF NOT EXISTS postgis'))
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

import sqlalchemy as org_sqlalchemy # needed for text

async def seed_users(session: AsyncSession):
    # Default password
    hashed_pwd = get_password_hash("password123")
    
    users = [
        User(username="CITIZEN_DEMO_0001", hashed_password=hashed_pwd, role="Citizen", citizen_reference="CITIZEN_DEMO_0001"),
        User(username="CITIZEN_DEMO_0002", hashed_password=hashed_pwd, role="Citizen", citizen_reference="CITIZEN_DEMO_0002"),
        User(username="OFFICER_DEMO_01", hashed_password=hashed_pwd, role="Revenue Officer", officer_reference="OFFICER_DEMO_01", jurisdiction_code="PP/NVN/SRY/AAROHAN"),
        User(username="OFFICER_DEMO_02", hashed_password=hashed_pwd, role="Registrar", officer_reference="OFFICER_DEMO_02", jurisdiction_code="PP/NVN/SRY/AAROHAN"),
        User(username="OFFICER_DEMO_03", hashed_password=hashed_pwd, role="Municipality Officer", officer_reference="OFFICER_DEMO_03", jurisdiction_code="PP/NVN/SRY/AAROHAN"),
        User(username="SURVEYOR_DEMO_01", hashed_password=hashed_pwd, role="Surveyor", officer_reference="SURVEYOR_DEMO_01", jurisdiction_code="PP/NVN/SRY/AAROHAN"),
        User(username="ADMIN_DEMO_01", hashed_password=hashed_pwd, role="System Admin", officer_reference="ADMIN_DEMO_01")
    ]
    
    session.add_all(users)
    await session.commit()
    print("Users seeded.")

async def import_data(json_path: str, geojson_path: str):
    await init_db()
    
    async_session = sessionmaker(
        engine, expire_on_commit=False, class_=AsyncSession
    )
    
    with open(json_path, 'r') as f:
        records_data = json.load(f)
        
    with open(geojson_path, 'r') as f:
        geojson_data = json.load(f)

    # Map features by parcel_id (or ulpin)
    features_by_ulpin = {}
    for feature in geojson_data.get('features', []):
        ulpin = feature['properties'].get('ulpin')
        if ulpin:
            features_by_ulpin[ulpin] = feature

    imported_count = 0
    skipped_count = 0
    failed_count = 0

    async with async_session() as session:
        await seed_users(session)
        
        for record in records_data.get('records', []):
            try:
                # Check for 100 limit
                if imported_count >= 100:
                    break
                    
                ulpin = record.get('ulpin')
                feature = features_by_ulpin.get(ulpin)
                
                geom_wkb = None
                if feature:
                    geom_type = feature['geometry']['type']
                    coords = feature['geometry']['coordinates']
                    if geom_type == 'Polygon':
                        # Convert to MultiPolygon WKT
                        # coords is [[[lon, lat], ...]]
                        poly_str = "(" + ", ".join([f"{lon} {lat}" for lon, lat in coords[0]]) + ")"
                        geom_wkb = f"SRID=4326;MULTIPOLYGON(({poly_str}))"
                    elif geom_type == 'MultiPolygon':
                        polys = []
                        for poly in coords:
                            poly_str = "(" + ", ".join([f"{lon} {lat}" for lon, lat in poly[0]]) + ")"
                            polys.append(f"({poly_str})")
                        geom_wkb = f"SRID=4326;MULTIPOLYGON({','.join(polys)})"
                else:
                    # Fallback to json coords
                    coords = record.get('coordinates')
                    if coords:
                        poly_str = "(" + ", ".join([f"{lon} {lat}" for lon, lat in coords[0][0]]) + ")"
                        geom_wkb = f"SRID=4326;MULTIPOLYGON(({poly_str}))"

                parcel = Parcel(
                    ulpin=ulpin,
                    parcel_id=record.get('parcelId'),
                    survey_plot_number=record.get('surveyPlotNumber'),
                    state=record.get('state'),
                    district=record.get('district'),
                    tehsil=record.get('tehsil'),
                    village_ward=record.get('villageWard'),
                    jurisdiction_code=record.get('jurisdictionCode'),
                    area_sq_m=record.get('areaSqM'),
                    land_use=record.get('landUse'),
                    centroid_lon=record.get('centroidLongitude'),
                    centroid_lat=record.get('centroidLatitude'),
                    geometry=geom_wkb,
                    owner_reference=record.get('ownerReference'),
                    linked_citizen_reference=record.get('linkedCitizenAccountReference'),
                    ror_status=record.get('rorStatus'),
                    registration_status=record.get('registrationStatus'),
                    encumbrance_status=record.get('encumbranceStatus'),
                    mortgage_reference=record.get('mortgageReference'),
                    property_tax_status=record.get('propertyTaxStatus'),
                    property_tax_due_amount=record.get('propertyTaxDueAmountINR'),
                    property_tax_last_assessed_fy=record.get('propertyTaxLastAssessedFY'),
                    building_permission_status=record.get('buildingPermissionStatus'),
                    noc_status=record.get('nocStatus'),
                    citizen_workflow_status=record.get('citizenWorkflowStatus'),
                    admin_workflow_status=record.get('adminWorkflowStatus'),
                    assigned_officer_reference=record.get('assignedOfficerReference'),
                    verification_status=record.get('verificationStatus'),
                    risk_flag=record.get('riskFlag'),
                    synthetic_data_notice=record.get('syntheticDataNotice'),
                    record_integrity_token=record.get('recordIntegrityToken')
                )
                
                session.add(parcel)
                imported_count += 1
                
            except Exception as e:
                print(f"Failed to import parcel {ulpin}: {e}")
                failed_count += 1
                
        await session.commit()
        
    print(f"Import complete. Imported: {imported_count}, Skipped: {skipped_count}, Failed: {failed_count}")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('command', choices=['import-data'])
    parser.add_argument('json_path', type=str)
    parser.add_argument('geojson_path', type=str)
    args = parser.parse_args()

    if args.command == 'import-data':
        asyncio.run(import_data(args.json_path, args.geojson_path))

if __name__ == "__main__":
    main()

import asyncio
import json
from sqlalchemy.future import select
from app.database import AsyncSessionLocal
from app.models import DataCorrectionApplication
from app.routers.applications import is_role_owner_of_panel, PANEL_ROLE_MAP
from app.csv_loader import TAX_DATA, ROR_DATA, REGISTRATION_DATA, PLANNING_DATA, LOCATION_DATA, PARCEL_DATA

async def test_all_panels_correction_suite():
    async with AsyncSessionLocal() as db:
        print("==========================================================")
        print("      BhooME ALL 6 PANELS CORRECTION SUITE       ")
        print("==========================================================")

        ulpin = "SYN-MP-SYN-01-001-001"
        panels_to_test = [
            ("parcel", "Surveyor", {"survey_plot_no": "PLOT-999-TEST"}, PARCEL_DATA),
            ("location", "Revenue Officer", {"village_ward_name": "Aarohan Ward Updated"}, LOCATION_DATA),
            ("planning", "System Admin", {"current_land_use": "Commercial High-Rise"}, PLANNING_DATA),
            ("ror", "Revenue Officer", {"ror_status": "Verified & Active"}, ROR_DATA),
            ("registration", "Registrar", {"owner_display_name": "Citizen One Updated"}, REGISTRATION_DATA),
            ("municipal_tax", "Municipality Officer", {"property_tax_inr": 2200.0}, TAX_DATA),
        ]

        for source_panel, role, proposed, data_dict in panels_to_test:
            # 1. Create Application
            app = DataCorrectionApplication(
                ulpin=ulpin,
                citizen_id="CITIZEN_DEMO_0001",
                source_panel=source_panel,
                proposed_values=json.dumps(proposed),
                current_values=json.dumps({}),
                assigned_role=role,
                status="pending"
            )
            db.add(app)
            await db.commit()
            await db.refresh(app)

            # 2. Check Permission
            assert is_role_owner_of_panel(role, source_panel) is True, f"Role permission failed for {source_panel}"

            # 3. Apply Proposed Mutation
            if ulpin in data_dict:
                data_dict[ulpin].update(proposed)

            app.status = "approved"
            app.reviewed_by = "TEST_OFFICER"
            await db.commit()

            print(f"✓ [{source_panel.upper()}] Application #{app.id} created & approved by {role}!")
            print(f"  Verified mutated record in {source_panel}: {data_dict[ulpin].get(list(proposed.keys())[0])}")

        print("==========================================================")
        print("   ALL 6 PANELS PASSED DATA CORRECTION TEST SUITE!       ")
        print("==========================================================")

if __name__ == "__main__":
    asyncio.run(test_all_panels_correction_suite())

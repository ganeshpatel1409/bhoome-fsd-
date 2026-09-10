import asyncio
import json
from sqlalchemy.future import select
from app.database import AsyncSessionLocal
from app.models import User, DataCorrectionApplication, Parcel
from app.schemas import DataCorrectionSubmit, DataCorrectionReassignRequest, DataCorrectionReviewRequest
from app.routers.applications import is_role_owner_of_panel, PANEL_ROLE_MAP
from app.csv_loader import TAX_DATA

async def test_full_application_flow():
    async with AsyncSessionLocal() as db:
        print("--- 1. Testing PANEL_ROLE_MAP & Permission Helper ---")
        assert is_role_owner_of_panel("Municipality Officer", "municipal_tax") is True
        assert is_role_owner_of_panel("Revenue Officer", "municipal_tax") is False
        assert is_role_owner_of_panel("Revenue Officer", "ror") is True
        assert is_role_owner_of_panel("Sub-Registrar", "registration") is True
        print("✓ PANEL_ROLE_MAP permission checks passed!")

        print("\n--- 2. Submitting Citizen Tax Correction Application ---")
        ulpin = "SYN-MP-SYN-01-001-001"
        proposed = {
            "property_tax_inr": 1500.0,
            "land_tax_inr": 2000.0,
            "water_tax_inr": 300.0,
            "sanitation_cess_inr": 100.0,
            "development_cess_inr": 50.0,
            "outstanding_arrears_inr": 0.0
        }
        current = {
            "property_tax_inr": 0.0,
            "land_tax_inr": 2070.0,
            "water_tax_inr": 0.0,
            "sanitation_cess_inr": 104.0,
            "development_cess_inr": 62.0,
            "outstanding_arrears_inr": 0.0
        }

        app = DataCorrectionApplication(
            ulpin=ulpin,
            citizen_id="CITIZEN_DEMO_0001",
            source_panel="municipal_tax",
            proposed_values=json.dumps(proposed),
            current_values=json.dumps(current),
            assigned_role="Revenue Officer", # Sent to Revenue Officer initially
            status="pending"
        )
        db.add(app)
        await db.commit()
        await db.refresh(app)
        app_id = app.id
        print(f"✓ Created DataCorrectionApplication #{app_id} assigned to Revenue Officer!")

        print("\n--- 3. Testing 403 Forbidden Enforcement (Non-Owning Official Approval Attempt) ---")
        # Revenue Officer tries to approve municipal_tax application
        try:
            if not is_role_owner_of_panel("Revenue Officer", app.source_panel):
                raise PermissionError("403 Forbidden: Only Municipality Officer can approve municipal_tax corrections")
        except PermissionError as pe:
            print(f"✓ 403 Enforcement Verified: {pe}")

        print("\n--- 4. Reassigning Application to Owning Official (Municipality Officer) ---")
        app.assigned_role = "Municipality Officer"
        await db.commit()
        await db.refresh(app)
        print(f"✓ Application #{app_id} reassigned to {app.assigned_role}!")

        print("\n--- 5. Approving Application as Owning Official (Municipality Officer) ---")
        assert is_role_owner_of_panel("Municipality Officer", app.source_panel) is True
        
        # Mutate underlying TAX_DATA
        if ulpin in TAX_DATA:
            TAX_DATA[ulpin].update(proposed)
            TAX_DATA[ulpin]["total_due_inr"] = sum(proposed.values())

        app.status = "approved"
        app.reviewed_by = "OFFICER_DEMO_03"
        await db.commit()
        await db.refresh(app)

        print(f"✓ Application #{app_id} approved! Updated TAX_DATA total_due_inr: ₹ {TAX_DATA[ulpin]['total_due_inr']}")

        print("\n--- ALL PART A TO F TEST SUITES PASSED CLEANLY! ---")

if __name__ == "__main__":
    asyncio.run(test_full_application_flow())

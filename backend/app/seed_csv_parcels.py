import asyncio
from sqlalchemy.future import select

from app.database import AsyncSessionLocal
from app.models import Parcel
from app.csv_loader import LOCATION_DATA, PARCEL_DATA, PLANNING_DATA, ROR_DATA, REGISTRATION_DATA, TAX_DATA
from app.geometry_utils import get_road_aligned_wkb

async def seed_csv_parcels():
    async with AsyncSessionLocal() as db:
        added = 0
        updated = 0
        
        # Sort ULPINs deterministically for clean round-robin assignment across Citizens 1 to 6
        sorted_ulpins = sorted(LOCATION_DATA.keys())
        
        for idx, ulpin in enumerate(sorted_ulpins):
            loc = LOCATION_DATA[ulpin]
            par = PARCEL_DATA.get(ulpin, {})
            plan = PLANNING_DATA.get(ulpin, {})
            ror = ROR_DATA.get(ulpin, {})
            reg = REGISTRATION_DATA.get(ulpin, {})
            tax = TAX_DATA.get(ulpin, {})

            # Calculate citizen owner in round-robin fashion (Citizens 1 to 6)
            citizen_num = (idx % 6) + 1
            citizen_ref = f"CITIZEN_DEMO_000{citizen_num}"

            stmt = select(Parcel).where(Parcel.ulpin == ulpin)
            res = await db.execute(stmt)
            p = res.scalar_one_or_none()

            if not p:
                st = loc.get("state_code", "MP")
                dt = loc.get("district_code", "BH")
                th = loc.get("tehsil_code", "HZ")

                p = Parcel(
                    ulpin=ulpin,
                    parcel_id=par.get("parcel_id") or f"PAR-{ulpin[-4:]}",
                    survey_plot_number=par.get("survey_plot_no") or "1/1",
                    state=loc.get("state") or "Madhya Pradesh",
                    district=loc.get("district") or "Bhopal",
                    tehsil=loc.get("tehsil") or "Huzur",
                    village_ward=loc.get("village") or "Navgaon",
                    jurisdiction_code=f"{st}/{dt}/{th}",
                    area_sq_m=par.get("area_sq_m") or 500.0,
                    land_use=plan.get("current_land_use") or "Residential",
                    centroid_lon=par.get("centroid_lng") or 77.5948,
                    centroid_lat=par.get("centroid_lat") or 12.9714,
                    geometry=get_road_aligned_wkb(ulpin, 77.5948, 12.9714),
                    owner_reference=reg.get("owner_reference") or "OWN-001",
                    linked_citizen_reference=citizen_ref,
                    ror_status=ror.get("ror_status") or "Active",
                    registration_status=reg.get("registration_status") or "Registered",
                    encumbrance_status=reg.get("mortgage_status") or "No Mortgage Recorded",
                    property_tax_status=tax.get("payment_status") or "Paid",
                    property_tax_due_amount=tax.get("total_due_inr") or 0.0,
                    building_permission_status=plan.get("building_permission_status") or "Approved",
                    noc_status=ror.get("noc_status") or "NOC Clear",
                    citizen_workflow_status="Clear",
                    admin_workflow_status="Clear",
                    assigned_officer_reference="OFFICER_DEMO_01",
                    verification_status="Verified",
                    synthetic_data_notice="Synthetic Land Stack dataset",
                    record_integrity_token=f"SHA256:{ulpin}"
                )
                db.add(p)
                added += 1
            else:
                # Update existing database record owner reference
                p.linked_citizen_reference = citizen_ref
                updated += 1

        await db.commit()
        print(f"Successfully seeded/reassigned {added} added, {updated} updated CSV dataset parcel records across Citizens 1-6!")

if __name__ == "__main__":
    asyncio.run(seed_csv_parcels())

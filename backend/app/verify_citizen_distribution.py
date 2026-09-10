import asyncio
from sqlalchemy.future import select
from sqlalchemy import func
from app.database import AsyncSessionLocal
from app.models import Parcel

async def verify_distribution():
    async with AsyncSessionLocal() as db:
        print("==========================================================")
        print("       BhooME CITIZEN PARCEL DISTRIBUTION REPORT          ")
        print("==========================================================")
        
        citizens = [f"CITIZEN_DEMO_000{i}" for i in range(1, 7)]
        total_parcels = 0

        for c in citizens:
            stmt = select(func.count(Parcel.id)).where(Parcel.linked_citizen_reference == c)
            res = await db.execute(stmt)
            count = res.scalar() or 0
            total_parcels += count
            print(f"  • {c} : {count} Properties linked")

        print("----------------------------------------------------------")
        print(f"  TOTAL PARCELS LINKED IN DATABASE: {total_parcels} Properties")
        print("==========================================================")

if __name__ == "__main__":
    asyncio.run(verify_distribution())

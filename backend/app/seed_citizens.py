import asyncio
from sqlalchemy.future import select
from app.database import AsyncSessionLocal
from app.models import User
from app.auth import get_password_hash

async def seed_more_citizens():
    async with AsyncSessionLocal() as db:
        pwd = get_password_hash("password123")
        added = 0
        for i in range(1, 7):
            c_id = f"CITIZEN_DEMO_000{i}"
            r = await db.execute(select(User).where(User.username == c_id))
            u = r.scalar_one_or_none()
            if not u:
                db.add(User(
                    username=c_id,
                    hashed_password=pwd,
                    role="Citizen",
                    citizen_reference=c_id
                ))
                added += 1
        await db.commit()
        print(f"Seeded {added} Citizen demo accounts!")

if __name__ == "__main__":
    asyncio.run(seed_more_citizens())

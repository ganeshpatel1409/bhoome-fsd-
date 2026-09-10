import asyncio
from sqlalchemy.future import select
from app.database import AsyncSessionLocal
from app.models import User, WorkflowCase
from app.schemas import WorkflowCaseCreate
from app.crud import create_workflow_case

async def test_create_case():
    async with AsyncSessionLocal() as db:
        stmt = select(User).where(User.username == "CITIZEN_DEMO_0001")
        res = await db.execute(stmt)
        user = res.scalar_one()

        req = WorkflowCaseCreate(
            case_type="CORRECTION",
            description="Flawed system land record discrepancy",
            target_official_role="Revenue Officer",
            ulpin="PP-NVN-SRY-000001"
        )

        c = await create_workflow_case(db, "PP-NVN-SRY-000001", req, user)
        print(f"SUCCESSFULLY CREATED WORKFLOW CASE #{c.id} ASSIGNED TO: {c.assigned_role}")

if __name__ == "__main__":
    asyncio.run(test_create_case())

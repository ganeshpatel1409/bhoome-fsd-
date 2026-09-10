from fastapi import Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from .database import get_db
from .auth import decode_token
from .models import User

async def get_current_user(request: Request, db: AsyncSession = Depends(get_db)):
    # Read token from HTTP-only cookie
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    
    payload = decode_token(token)
    username: str = payload.get("sub")
    if username is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    
    stmt = select(User).where(User.username == username)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    return user

async def get_current_active_citizen(current_user: User = Depends(get_current_user)):
    if current_user.role != "Citizen":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

async def get_current_officer(current_user: User = Depends(get_current_user)):
    officer_roles = ["Revenue Officer", "Surveyor", "Registrar", "Municipality Officer", "System Admin"]
    if current_user.role not in officer_roles:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

async def get_current_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "System Admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

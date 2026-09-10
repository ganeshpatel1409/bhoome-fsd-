from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from datetime import timedelta
import os

from .. import schemas, models, auth, deps, database

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login")
async def login(response: Response, user_data: schemas.LoginRequest, db: AsyncSession = Depends(database.get_db)):
    user = None
    
    if user_data.ulpin:
        # Resolve ULPIN to linked citizen account
        stmt = select(models.Parcel).where(models.Parcel.ulpin == user_data.ulpin)
        result = await db.execute(stmt)
        parcel = result.scalar_one_or_none()
        
        if parcel and parcel.linked_citizen_reference:
            stmt_user = select(models.User).where(
                (models.User.username == parcel.linked_citizen_reference) |
                (models.User.citizen_reference == parcel.linked_citizen_reference)
            )
            res_user = await db.execute(stmt_user)
            user = res_user.scalar_one_or_none()
            
    elif user_data.username:
        stmt = select(models.User).where(models.User.username == user_data.username)
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()

    if not user or not user_data.password or not auth.verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect login credentials or ULPIN not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username, "role": user.role}, expires_delta=access_token_expires
    )
    
    refresh_token_expires = timedelta(days=auth.REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_token = auth.create_refresh_token(
        data={"sub": user.username}, expires_delta=refresh_token_expires
    )

    is_secure = os.environ.get("ENV") == "production"
    
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=is_secure,
        samesite="lax",
        max_age=auth.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )
    
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=is_secure,
        samesite="lax",
        path="/api/v1/auth/refresh",
        max_age=auth.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60
    )

    return {"message": "Successfully logged in", "role": user.role}



@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token")
    response.delete_cookie(key="refresh_token", path="/api/v1/auth/refresh")
    return {"message": "Successfully logged out"}

@router.get("/me", response_model=schemas.UserOut)
async def read_users_me(current_user: models.User = Depends(deps.get_current_user)):
    return current_user

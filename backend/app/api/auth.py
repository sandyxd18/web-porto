from fastapi import APIRouter, Depends, HTTPException, Response, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import verify_password, create_access_token, get_current_user_optional
from app.models import User
from app.schemas import LoginRequest
from app.core.config import settings

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login")
async def login(credentials: LoginRequest, response: Response, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.username == credentials.username))
    user = result.scalars().first()
    
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )
    
    token = create_access_token({"sub": user.username})
    
    # Set HttpOnly cookie
    response.set_cookie(
        key="admin_token",
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        domain=settings.COOKIE_DOMAIN or None,
        path="/",
        max_age=60 * 60 * 24 * 7,
    )
    
    return {"message": "Logged in successfully", "username": user.username}

@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(
        key="admin_token",
        path="/",
        domain=settings.COOKIE_DOMAIN or None,
        secure=settings.COOKIE_SECURE,
        httponly=True,
        samesite="lax",
    )
    return {"message": "Logged out successfully"}

@router.get("/me")
async def get_me(request: Request):
    username = get_current_user_optional(request)
    if username:
        return {"authenticated": True, "username": username}
    return {"authenticated": False, "username": None}

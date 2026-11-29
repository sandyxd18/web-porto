import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.core.database import get_db
from app.core.security import require_admin_user
from app.s3 import upload_file_to_s3
from app import models, schemas

router = APIRouter(prefix="/admin", tags=["admin"])

# Middleware/dependency check for all admin endpoints
async def admin_guard(request: Request):
    return require_admin_user(request)

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    _: str = Depends(admin_guard),
):
    contents = await file.read()
    ext = file.filename.split(".")[-1] if "." in file.filename else ""
    filename = f"{uuid.uuid4().hex}.{ext}" if ext else uuid.uuid4().hex
    url = upload_file_to_s3(contents, filename, file.content_type or "application/octet-stream")
    return {"url": url}

# --- Site Settings ---
@router.get("/settings", response_model=schemas.SiteSettingsSchema)
async def get_settings(db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.SiteSettings).where(models.SiteSettings.id == 1))
    s = res.scalars().first()
    if not s:
        s = models.SiteSettings(id=1)
        db.add(s)
        await db.commit()
        await db.refresh(s)
    return s

@router.put("/settings", response_model=schemas.SiteSettingsSchema)
async def update_settings(payload: schemas.SiteSettingsSchema, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.SiteSettings).where(models.SiteSettings.id == 1))
    s = res.scalars().first()
    if not s:
        s = models.SiteSettings(id=1)
        db.add(s)
    
    for key, val in payload.model_dump().items():
        if key != "id":
            setattr(s, key, val)
            
    await db.commit()
    await db.refresh(s)
    return s

# --- Services ---
@router.post("/services", response_model=schemas.ServiceSchema)
async def create_service(item: schemas.ServiceIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    obj = models.Service(**item.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.put("/services/{service_id}", response_model=schemas.ServiceSchema)
async def update_service(service_id: int, item: schemas.ServiceIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.Service).where(models.Service.id == service_id))
    obj = res.scalars().first()
    if not obj:
        raise HTTPException(status_code=404, detail="Service not found")
    for k, v in item.model_dump().items():
        setattr(obj, k, v)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.delete("/services/{service_id}")
async def delete_service(service_id: int, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    await db.execute(delete(models.Service).where(models.Service.id == service_id))
    await db.commit()
    return {"message": "Deleted"}

# --- Portfolios ---
@router.post("/portfolios", response_model=schemas.PortfolioSchema)
async def create_portfolio(item: schemas.PortfolioIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    obj = models.Portfolio(**item.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.put("/portfolios/{portfolio_id}", response_model=schemas.PortfolioSchema)
async def update_portfolio(portfolio_id: int, item: schemas.PortfolioIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.Portfolio).where(models.Portfolio.id == portfolio_id))
    obj = res.scalars().first()
    if not obj:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    for k, v in item.model_dump().items():
        setattr(obj, k, v)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.delete("/portfolios/{portfolio_id}")
async def delete_portfolio(portfolio_id: int, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    await db.execute(delete(models.Portfolio).where(models.Portfolio.id == portfolio_id))
    await db.commit()
    return {"message": "Deleted"}

# --- Education ---
@router.post("/education", response_model=schemas.EducationSchema)
async def create_education(item: schemas.EducationIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    obj = models.Education(**item.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.put("/education/{edu_id}", response_model=schemas.EducationSchema)
async def update_education(edu_id: int, item: schemas.EducationIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.Education).where(models.Education.id == edu_id))
    obj = res.scalars().first()
    if not obj:
        raise HTTPException(status_code=404, detail="Education not found")
    for k, v in item.model_dump().items():
        setattr(obj, k, v)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.delete("/education/{edu_id}")
async def delete_education(edu_id: int, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    await db.execute(delete(models.Education).where(models.Education.id == edu_id))
    await db.commit()
    return {"message": "Deleted"}

# --- Skills ---
@router.post("/skills", response_model=schemas.SkillSchema)
async def create_skill(item: schemas.SkillIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    obj = models.Skill(**item.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.put("/skills/{skill_id}", response_model=schemas.SkillSchema)
async def update_skill(skill_id: int, item: schemas.SkillIn, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.Skill).where(models.Skill.id == skill_id))
    obj = res.scalars().first()
    if not obj:
        raise HTTPException(status_code=404, detail="Skill not found")
    for k, v in item.model_dump().items():
        setattr(obj, k, v)
    await db.commit()
    await db.refresh(obj)
    return obj

@router.delete("/skills/{skill_id}")
async def delete_skill(skill_id: int, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    await db.execute(delete(models.Skill).where(models.Skill.id == skill_id))
    await db.commit()
    return {"message": "Deleted"}

# --- Section Headings ---
@router.put("/headings/{heading_id}", response_model=schemas.SectionHeadingSchema)
async def update_heading(heading_id: int, item: schemas.SectionHeadingSchema, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.SectionHeading).where(models.SectionHeading.id == heading_id))
    obj = res.scalars().first()
    if not obj:
        raise HTTPException(status_code=404, detail="Heading not found")
    for k, v in item.model_dump(exclude={"id"}).items():
        setattr(obj, k, v)
    await db.commit()
    await db.refresh(obj)
    return obj

# --- Contact Info ---
@router.put("/contact-info/{contact_id}", response_model=schemas.ContactInfoSchema)
async def update_contact_info(contact_id: int, item: schemas.ContactInfoSchema, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.ContactInfo).where(models.ContactInfo.id == contact_id))
    obj = res.scalars().first()
    if not obj:
        raise HTTPException(status_code=404, detail="Contact info not found")
    for k, v in item.model_dump(exclude={"id"}).items():
        setattr(obj, k, v)
    await db.commit()
    await db.refresh(obj)
    return obj

# --- Social Links ---
@router.put("/social-links/{social_id}", response_model=schemas.SocialLinkSchema)
async def update_social_link(social_id: int, item: schemas.SocialLinkSchema, db: AsyncSession = Depends(get_db), _: str = Depends(admin_guard)):
    res = await db.execute(select(models.SocialLink).where(models.SocialLink.id == social_id))
    obj = res.scalars().first()
    if not obj:
        raise HTTPException(status_code=404, detail="Social link not found")
    for k, v in item.model_dump(exclude={"id"}).items():
        setattr(obj, k, v)
    await db.commit()
    await db.refresh(obj)
    return obj

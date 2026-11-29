from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app import models, schemas

router = APIRouter(prefix="/public", tags=["public"])

@router.get("/content", response_model=schemas.PublicContentPayload)
async def get_public_content(db: AsyncSession = Depends(get_db)):
    # Settings
    settings_res = await db.execute(select(models.SiteSettings).where(models.SiteSettings.id == 1))
    site_settings = settings_res.scalars().first()
    
    # Headings
    headings_res = await db.execute(select(models.SectionHeading).order_by(models.SectionHeading.order, models.SectionHeading.id))
    headings = headings_res.scalars().all()
    
    # Services
    services_res = await db.execute(select(models.Service).order_by(models.Service.order, models.Service.id))
    services = services_res.scalars().all()
    
    # Portfolios
    portfolios_res = await db.execute(select(models.Portfolio).order_by(models.Portfolio.order, models.Portfolio.id))
    portfolios = portfolios_res.scalars().all()
    
    # Education
    edu_res = await db.execute(select(models.Education).order_by(models.Education.order, models.Education.id))
    education = edu_res.scalars().all()
    
    # Skills
    skills_res = await db.execute(select(models.Skill).order_by(models.Skill.column, models.Skill.order, models.Skill.id))
    skills = skills_res.scalars().all()
    
    # Logos
    logos_res = await db.execute(select(models.LogoItem).order_by(models.LogoItem.order, models.LogoItem.id))
    logos = logos_res.scalars().all()
    
    # Contact Info
    contact_res = await db.execute(select(models.ContactInfo).order_by(models.ContactInfo.order, models.ContactInfo.id))
    contact_info = contact_res.scalars().all()
    
    # Social Links
    social_res = await db.execute(select(models.SocialLink).order_by(models.SocialLink.order, models.SocialLink.id))
    social_links = social_res.scalars().all()
    
    return {
        "settings": site_settings,
        "headings": headings,
        "services": services,
        "portfolios": portfolios,
        "education": education,
        "skills": skills,
        "logos": logos,
        "contact_info": contact_info,
        "social_links": social_links,
    }

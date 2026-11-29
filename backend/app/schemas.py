from pydantic import BaseModel, ConfigDict
from typing import Optional, List

class UserOut(BaseModel):
    id: int
    username: str
    model_config = ConfigDict(from_attributes=True)

class LoginRequest(BaseModel):
    username: str
    password: str

class SiteSettingsSchema(BaseModel):
    id: int = 1
    brand_name: str
    pre_title: str
    hero_name: str
    hero_name_highlight: str
    hero_intro: str
    hero_image: Optional[str] = None
    page_title: str
    resume_file: Optional[str] = None
    footer_copyright: str
    footer_credit_name: str
    footer_credit_url: str
    footer_design_credit: str
    model_config = ConfigDict(from_attributes=True)

class SectionHeadingSchema(BaseModel):
    id: int
    name: str
    pre_title: str
    title: str
    description: str
    order: int
    model_config = ConfigDict(from_attributes=True)

# Request bodies for create/update: no `id` (the database assigns it, and the
# URL carries it on update). Fields the admin form does not ask for get defaults.
class ServiceIn(BaseModel):
    title: str
    icon_svg: str = ""
    description: str
    order: int = 0

class ServiceSchema(ServiceIn):
    id: int
    model_config = ConfigDict(from_attributes=True)

class PortfolioIn(BaseModel):
    title: str
    image: str = ""
    tags: str = ""
    description: str
    order: int = 0

class PortfolioSchema(PortfolioIn):
    id: int
    model_config = ConfigDict(from_attributes=True)

class EducationIn(BaseModel):
    title: str
    description: str
    years: str
    order: int = 0

class EducationSchema(EducationIn):
    id: int
    model_config = ConfigDict(from_attributes=True)

class SkillIn(BaseModel):
    name: str
    column: int = 1
    order: int = 0

class SkillSchema(SkillIn):
    id: int
    model_config = ConfigDict(from_attributes=True)

class LogoItemSchema(BaseModel):
    id: int
    name: str
    image: str
    width: int
    order: int
    model_config = ConfigDict(from_attributes=True)

class ContactInfoSchema(BaseModel):
    id: int
    label: str
    value: str
    icon_svg: str
    order: int
    model_config = ConfigDict(from_attributes=True)

class SocialLinkSchema(BaseModel):
    id: int
    name: str
    url: str
    icon_svg: str
    order: int
    model_config = ConfigDict(from_attributes=True)

class PublicContentPayload(BaseModel):
    settings: Optional[SiteSettingsSchema] = None
    headings: List[SectionHeadingSchema] = []
    services: List[ServiceSchema] = []
    portfolios: List[PortfolioSchema] = []
    education: List[EducationSchema] = []
    skills: List[SkillSchema] = []
    logos: List[LogoItemSchema] = []
    contact_info: List[ContactInfoSchema] = []
    social_links: List[SocialLinkSchema] = []

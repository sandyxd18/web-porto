from sqlalchemy import Column, Integer, String, Text, Boolean
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(120), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)

class SiteSettings(Base):
    __tablename__ = "site_settings"

    id = Column(Integer, primary_key=True, default=1)
    brand_name = Column(String(120), default="SXD")
    pre_title = Column(String(120), default="My name is")
    hero_name = Column(String(120), default="Sandy")
    hero_name_highlight = Column(String(120), default="Hidayatullah")
    hero_intro = Column(Text, default="Computer Engineering student with hands-on experience in network and server infrastructure. I design, build and keep production networks, VMware clusters and bare-metal servers running.")
    hero_image = Column(String(500), nullable=True)
    page_title = Column(String(120), default="Sandy Hidayatullah - IT Operation Engineer")
    resume_file = Column(String(500), nullable=True)
    footer_copyright = Column(String(200), default="Copyright {year} All rights reserved | This website is made by")
    footer_credit_name = Column(String(120), default="Manifest_Team")
    footer_credit_url = Column(String(500), default="")
    footer_design_credit = Column(String(120), default="")

class SectionHeading(Base):
    __tablename__ = "section_headings"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)
    pre_title = Column(String(120), default="")
    title = Column(String(120), nullable=False)
    description = Column(Text, default="")
    order = Column(Integer, default=0)

class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(120), nullable=False)
    icon_svg = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    order = Column(Integer, default=0)

class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    image = Column(String(500), nullable=False)
    tags = Column(String(300), default="")
    description = Column(Text, nullable=False)
    order = Column(Integer, default=0)

class Education(Base):
    __tablename__ = "education"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(String(200), nullable=False)
    years = Column(String(120), nullable=False)
    order = Column(Integer, default=0)

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    column = Column(Integer, default=1)
    order = Column(Integer, default=0)

class LogoItem(Base):
    __tablename__ = "logo_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    image = Column(String(500), nullable=False)
    width = Column(Integer, default=128)
    order = Column(Integer, default=0)

class ContactInfo(Base):
    __tablename__ = "contact_info"

    id = Column(Integer, primary_key=True, index=True)
    label = Column(String(120), nullable=False)
    value = Column(String(300), nullable=False)
    icon_svg = Column(Text, nullable=False)
    order = Column(Integer, default=0)

class SocialLink(Base):
    __tablename__ = "social_links"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    url = Column(String(500), nullable=False)
    icon_svg = Column(Text, nullable=False)
    order = Column(Integer, default=0)

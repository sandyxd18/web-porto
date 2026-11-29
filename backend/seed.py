import asyncio
import os
from pathlib import Path
from sqlalchemy import select
from app.core.database import engine, Base, AsyncSessionLocal
from app.core.security import get_password_hash
from app.models import (
    User, SiteSettings, SectionHeading, Service, Portfolio,
    Education, Skill, LogoItem, ContactInfo, SocialLink
)
from app.s3 import upload_file_to_s3

SEED_DIR = Path(__file__).resolve().parent / "seed_data"
STATIC_DIR = Path(__file__).resolve().parent.parent / "static"

def read_svg(name: str) -> str:
    path = SEED_DIR / "icons" / f"{name}.svg"
    if path.exists():
        return path.read_text()
    return ""

def upload_local_file(rel_path: str, content_type: str) -> str:
    full_path = STATIC_DIR / rel_path
    if not full_path.exists():
        return ""
    file_bytes = full_path.read_bytes()
    filename = Path(rel_path).name
    return upload_file_to_s3(file_bytes, filename, content_type)

SECTION_HEADINGS = [
    {"name": "services", "pre_title": "Services", "title": "Specialized In", "description": "", "order": 1},
    {"name": "portfolios", "pre_title": "My Projects", "title": "Featured Portfolios", "description": "", "order": 2},
    {"name": "skills", "pre_title": "Learning Path", "title": "Skills & Education", "description": "For 2+ years, I have been continuously learning in the field of Networking and System Administrator, and here you can see a summary of my skills.", "order": 3},
]

SERVICES = [
    {"title": "Networking", "icon_svg": read_svg("networking"), "description": "Turn what you have in mind of a digital product into reality. For any platform you consider.", "order": 1},
    {"title": "Sysadmin", "icon_svg": read_svg("sysadmin"), "description": "Standard designing, building, and implementing your applications with documentation.", "order": 2},
    {"title": "Server Infrastructure", "icon_svg": read_svg("server"), "description": "Create and maintain your infrastructure and also take care of its performance and traffic capacity.", "order": 3},
]

PORTFOLIOS = [
    {"title": "Network Device Configuration", "image": "images/portfolios/network.jpg", "tags": "MikroTik, Cisco, Aruba", "description": "Create low level designs for network topologies, configure devices, and monitor devices in production environments.", "order": 1},
    {"title": "VMware Monthly Maintenance", "image": "images/portfolios/vmware.jpg", "tags": "ESXi, vCenter, Active Directory", "description": "Monitoring the resources of a company's VMware infrastructure cluster as well as migrating VMs, updating ESXi host version, etc.", "order": 2},
    {"title": "Server Maintenance", "image": "images/portfolios/server.jpeg", "tags": "HPE Proliant & SimpliVity, Dell PowerEdge", "description": "Maintain and check the health of servers in Companies and Government Agencies both in terms of hardware and software.", "order": 3},
]

EDUCATION = [
    {"title": "SMK IDN Boarding School", "description": "Vocational High School - Computer & Network Engineering", "years": "2020 - 2023", "order": 1},
    {"title": "Telkom University", "description": "Bachelor's Degree - Computer Engineering", "years": "2023 - Present", "order": 2},
]

SKILLS = [
    ("MikroTik", 1), ("Cisco", 1), ("Aruba", 1), ("HPE", 1), ("FortiGate", 1),
    ("Ubuntu Server", 2), ("VMware", 2), ("Devops Culture", 2), ("Containerization", 2), ("Kubernetes", 2),
]

LOGOS = [
    ("mikrotik", 228), ("cisco", 128), ("aruba", 128), ("hpe2", 150), ("fortinet", 180),
    ("ubuntu", 160), ("vmware", 160), ("cicd", 128), ("docker", 180), ("kubernetes", 256),
]

CONTACT_INFO = [
    {"label": "Address", "value": "Jln. Gaharu no 14, Cileungsi, Bogor", "icon_svg": read_svg("address"), "order": 1},
    {"label": "Phone", "value": "+62 851-5661-2737", "icon_svg": read_svg("phone"), "order": 2},
    {"label": "Email", "value": "sandyidn04@gmail.com", "icon_svg": read_svg("email"), "order": 3},
]

SOCIAL_LINKS = [
    {"name": "Instagram", "url": "https://instagram.com/therealsandyhidayat/", "icon_svg": read_svg("instagram"), "order": 1},
    {"name": "LinkedIn", "url": "https://www.linkedin.com/in/sandy-hidayatullah-6a4219218", "icon_svg": read_svg("linkedin"), "order": 2},
    {"name": "GitHub", "url": "https://github.com/sandyxd18", "icon_svg": read_svg("github"), "order": 3},
]

async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # Seed Admin User
        # Set ADMIN_PASSWORD in .env before the first start on a server. It is only
        # used when the admin user does not exist yet.
        admin_password = os.getenv("ADMIN_PASSWORD") or "admin123"
        user_res = await db.execute(select(User).where(User.username == "admin"))
        if not user_res.scalars().first():
            admin_user = User(username="admin", hashed_password=get_password_hash(admin_password))
            db.add(admin_user)
            await db.commit()
            print("Created admin user 'admin'" + (" with the DEFAULT password, set ADMIN_PASSWORD" if admin_password == "admin123" else ""))

        # Seed Settings
        setting_res = await db.execute(select(SiteSettings).where(SiteSettings.id == 1))
        existing_settings = setting_res.scalars().first()
        if not existing_settings:
            hero_url = upload_local_file("images/hero.svg", "image/svg+xml")
            resume_url = upload_local_file("resume.pdf", "application/pdf")
            s = SiteSettings(
                id=1,
                hero_image=hero_url,
                resume_file=resume_url
            )
            db.add(s)
            await db.commit()
            print("Seeded SiteSettings")
        else:
            # Backfill files an earlier run could not find. Only empty fields are
            # touched, so files the admin uploaded later are kept.
            if not existing_settings.hero_image:
                existing_settings.hero_image = upload_local_file("images/hero.svg", "image/svg+xml")
            if not existing_settings.resume_file:
                existing_settings.resume_file = upload_local_file("resume.pdf", "application/pdf")
            await db.commit()

        # Seed Section Headings
        for sh in SECTION_HEADINGS:
            res = await db.execute(select(SectionHeading).where(SectionHeading.name == sh["name"]))
            if not res.scalars().first():
                db.add(SectionHeading(**sh))
        await db.commit()

        # Seed Services
        serv_res = await db.execute(select(Service))
        existing_services = serv_res.scalars().all()
        if not existing_services:
            for serv in SERVICES:
                db.add(Service(**serv))
            await db.commit()
        else:
            for idx, serv in enumerate(existing_services):
                if idx < len(SERVICES) and not serv.icon_svg:
                    serv.icon_svg = SERVICES[idx]["icon_svg"]
            await db.commit()

        # Seed Portfolios
        port_res = await db.execute(select(Portfolio))
        existing_portfolios = port_res.scalars().all()
        if not existing_portfolios:
            for p in PORTFOLIOS:
                img_url = upload_local_file(p["image"], "image/jpeg")
                db.add(Portfolio(title=p["title"], image=img_url, tags=p["tags"], description=p["description"], order=p["order"]))
            await db.commit()
        else:
            seed_images = {p["title"]: p["image"] for p in PORTFOLIOS}
            for port in existing_portfolios:
                if not port.image and port.title in seed_images:
                    port.image = upload_local_file(seed_images[port.title], "image/jpeg")
            await db.commit()

        # Seed Education
        edu_res = await db.execute(select(Education))
        if not edu_res.scalars().first():
            for ed in EDUCATION:
                db.add(Education(**ed))
            await db.commit()

        # Seed Skills
        sk_res = await db.execute(select(Skill))
        if not sk_res.scalars().first():
            for idx, (name, col) in enumerate(SKILLS, 1):
                db.add(Skill(name=name, column=col, order=idx))
            await db.commit()

        # Seed Logos
        logo_res = await db.execute(select(LogoItem))
        existing_logos = logo_res.scalars().all()
        if not existing_logos:
            for idx, (name, w) in enumerate(LOGOS, 1):
                img_url = upload_local_file(f"images/slider-icons/{name}.png", "image/png")
                db.add(LogoItem(name=name, image=img_url, width=w, order=idx))
            await db.commit()
        else:
            seed_logos = {name for name, _ in LOGOS}
            for logo in existing_logos:
                if not logo.image and logo.name in seed_logos:
                    logo.image = upload_local_file(f"images/slider-icons/{logo.name}.png", "image/png")
            await db.commit()

        # Seed Contact Info
        c_res = await db.execute(select(ContactInfo))
        existing_contact = c_res.scalars().all()
        if not existing_contact:
            for ci in CONTACT_INFO:
                db.add(ContactInfo(**ci))
            await db.commit()
        else:
            for idx, ci in enumerate(existing_contact):
                if idx < len(CONTACT_INFO) and not ci.icon_svg:
                    ci.icon_svg = CONTACT_INFO[idx]["icon_svg"]
            await db.commit()

        # Seed Social Links
        soc_res = await db.execute(select(SocialLink))
        existing_social = soc_res.scalars().all()
        if not existing_social:
            for sl in SOCIAL_LINKS:
                db.add(SocialLink(**sl))
            await db.commit()
        else:
            for idx, sl in enumerate(existing_social):
                if idx < len(SOCIAL_LINKS) and not sl.icon_svg:
                    sl.icon_svg = SOCIAL_LINKS[idx]["icon_svg"]
            await db.commit()

        print("Backend seed completed successfully!")

if __name__ == "__main__":
    asyncio.run(main())

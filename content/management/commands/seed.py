from pathlib import Path

from django.core.management.base import BaseCommand
from django.core.files import File
from django.conf import settings

from content.models import (
    SiteSettings,
    SectionHeading,
    NavLink,
    Service,
    Portfolio,
    Education,
    Skill,
    LogoItem,
    ContactInfo,
    SocialLink,
)


SEED_DIR = Path(__file__).resolve().parent.parent.parent.parent / "content" / "seed_data"
STATIC_DIR = settings.BASE_DIR / "static"


def svg(name: str) -> str:
    return (SEED_DIR / "icons" / f"{name}.svg").read_text()


def static_file(path: str) -> File:
    return File(open(STATIC_DIR / path, "rb"))


NAV_LINKS = [
    {"label": "Services", "url": "#services", "is_external": False, "order": 1},
    {"label": "Portfolio", "url": "#portfolios", "is_external": False, "order": 2},
    {"label": "Skills", "url": "#skills", "is_external": False, "order": 3},
    {"label": "Contact", "url": "#contact", "is_external": False, "order": 4},
]

SECTION_HEADINGS = [
    {
        "name": "services",
        "pre_title": "Services",
        "title": "Specialized In",
        "description": "",
        "order": 1,
    },
    {
        "name": "portfolios",
        "pre_title": "My Projects",
        "title": "Featured Portfolios",
        "description": "",
        "order": 2,
    },
    {
        "name": "skills",
        "pre_title": "Learning Path",
        "title": "Skills & Education",
        "description": "For 2+ years, I have been continuously learning in the field of Networking and System Administrator, and here you can see a summary of my skills. Field of Networking and System administrator.",
        "order": 3,
    },
]

SERVICES = [
    {
        "title": "Networking",
        "icon_svg": svg("networking"),
        "description": "Turn what you have in mind of a digital product into reality. For any platform you consider.",
        "order": 1,
    },
    {
        "title": "Sysadmin",
        "icon_svg": svg("sysadmin"),
        "description": "Standard designing, building, and implementing your applications with documentation.",
        "order": 2,
    },
    {
        "title": "Server Infrastructure",
        "icon_svg": svg("server"),
        "description": "Create and maintain your infrastructure and also take care of its performance and traffic capacity.",
        "order": 3,
    },
]

PORTFOLIOS = [
    {
        "title": "Network Device Configuration",
        "image": "images/portfolios/network.jpg",
        "tags": "MikroTik, Cisco, Aruba",
        "description": "Create low level designs for network topologies, configure devices, and monitor devices in production environments.",
        "order": 1,
    },
    {
        "title": "VMware Monthly Maintenance",
        "image": "images/portfolios/vmware.jpg",
        "tags": "ESXi, vCenter, Active Directory",
        "description": "Monitoring the resources of a company's VMware infrastructure cluster as well as migrating VMs, updating ESXi host version, etc.",
        "order": 2,
    },
    {
        "title": "Server Maintenance",
        "image": "images/portfolios/server.jpeg",
        "tags": "HPE Proliant & SimpliVity, Dell PowerEdge",
        "description": "Maintain and check the health of servers in Companies and Government Agencies both in terms of hardware and software.",
        "order": 3,
    },
]

EDUCATION = [
    {
        "title": "SMK IDN Boarding School",
        "description": "Vocational High School - Computer & Network Engineering",
        "years": "2020 - 2023",
        "order": 1,
    },
    {
        "title": "Telkom University",
        "description": "Bachelor's Degree - Computer Engineering",
        "years": "2023 - Present",
        "order": 2,
    },
]

SKILLS = [
    ("MikroTik", 1),
    ("Cisco", 1),
    ("Aruba", 1),
    ("HPE", 1),
    ("FortiGate", 1),
    ("Ubuntu Server", 2),
    ("VMware", 2),
    ("Devops Culture", 2),
    ("Containerization", 2),
    ("Kubernetes", 2),
]

LOGOS = [
    ("mikrotik", 228),
    ("cisco", 128),
    ("aruba", 128),
    ("hpe2", 150),
    ("fortinet", 180),
    ("ubuntu", 160),
    ("vmware", 160),
    ("cicd", 128),
    ("docker", 180),
    ("kubernetes", 256),
]

CONTACT_INFO = [
    {
        "label": "Address",
        "value": "Jln. Gaharu no 14, Cileungsi, Bogor",
        "icon_svg": svg("address"),
        "order": 1,
    },
    {
        "label": "Phone",
        "value": "+62 851-5661-2737",
        "icon_svg": svg("phone"),
        "order": 2,
    },
    {
        "label": "Email",
        "value": "sandyidn04@gmail.com",
        "icon_svg": svg("email"),
        "order": 3,
    },
]

SOCIAL_LINKS = [
    {
        "name": "Instagram",
        "url": "https://instagram.com/therealsandyhidayat/",
        "icon_svg": svg("instagram"),
        "order": 1,
    },
    {
        "name": "LinkedIn",
        "url": "https://www.linkedin.com/in/sandy-hidayatullah-6a4219218",
        "icon_svg": svg("linkedin"),
        "order": 2,
    },
    {
        "name": "GitHub",
        "url": "https://github.com/sandyxd18",
        "icon_svg": svg("github"),
        "order": 3,
    },
]


class Command(BaseCommand):
    help = "Seed the portfolio database with initial content from the static source files."

    def add_arguments(self, parser):
        parser.add_argument(
            "--force",
            action="store_true",
            help="Delete existing content and recreate from seed data.",
        )

    def handle(self, *args, **options):
        force = options["force"]

        # Use SocialLink (last seeded) as marker — if it exists, seed is done
        if not force and SocialLink.objects.exists():
            self.stdout.write(self.style.WARNING("Database already seeded; skipping. Use --force to reseed."))
            return

        self._seed_site_settings(force)
        self._seed_models(NavLink, NAV_LINKS, force)
        self._seed_models(SectionHeading, SECTION_HEADINGS, force)
        self._seed_models(Service, SERVICES, force)
        self._seed_portfolios(force)
        self._seed_models(Education, EDUCATION, force)
        self._seed_skills(force)
        self._seed_logos(force)
        self._seed_models(ContactInfo, CONTACT_INFO, force)
        self._seed_models(SocialLink, SOCIAL_LINKS, force)

        self.stdout.write(self.style.SUCCESS("Seed complete."))

    def _seed_site_settings(self, force):
        settings_obj = SiteSettings.load()
        if not settings_obj.hero_image or force:
            with static_file("images/hero.svg") as f:
                settings_obj.hero_image.save("hero.svg", f, save=True)
        if not settings_obj.resume_file or force:
            with static_file("resume.pdf") as f:
                settings_obj.resume_file.save("resume.pdf", f, save=True)
        self.stdout.write(self.style.SUCCESS("Site settings OK."))

    def _seed_models(self, model, items, force):
        if force:
            model.objects.all().delete()

        if not force and model.objects.exists():
            self.stdout.write(f"{model.__name__} already seeded, skipping.")
            return

        for item in items:
            model.objects.create(**item)
        self.stdout.write(self.style.SUCCESS(f"{model.__name__} seeded."))

    def _seed_portfolios(self, force):
        if force:
            Portfolio.objects.all().delete()

        if not force and Portfolio.objects.exists():
            self.stdout.write("Portfolio already seeded, skipping.")
            return

        for item in PORTFOLIOS:
            data = {k: v for k, v in item.items() if k != "image"}
            portfolio = Portfolio.objects.create(**data)
            with static_file(item["image"]) as f:
                portfolio.image.save(Path(item["image"]).name, f, save=True)
        self.stdout.write(self.style.SUCCESS("Portfolio seeded."))

    def _seed_skills(self, force):
        if force:
            Skill.objects.all().delete()

        if not force and Skill.objects.exists():
            self.stdout.write("Skills already seeded, skipping.")
            return

        for index, (name, column) in enumerate(SKILLS, start=1):
            Skill.objects.create(name=name, column=column, order=index)
        self.stdout.write(self.style.SUCCESS("Skills seeded."))

    def _seed_logos(self, force):
        if force:
            LogoItem.objects.all().delete()

        if not force and LogoItem.objects.exists():
            self.stdout.write("Logos already seeded, skipping.")
            return

        for index, (name, width) in enumerate(LOGOS, start=1):
            logo = LogoItem.objects.create(name=name, width=width, order=index)
            with static_file(f"images/slider-icons/{name}.png") as f:
                logo.image.save(f"{name}.png", f, save=True)
        self.stdout.write(self.style.SUCCESS("Logos seeded."))

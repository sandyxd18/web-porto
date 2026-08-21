from django.shortcuts import render
from .models import (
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


def home(request):
    settings = SiteSettings.load()
    nav_links = NavLink.objects.all()
    section_headings = {h.name: h for h in SectionHeading.objects.all()}
    services = Service.objects.all()
    portfolios = Portfolio.objects.all()
    education = Education.objects.all()
    skills_left = Skill.objects.filter(column=1)
    skills_right = Skill.objects.filter(column=2)
    logos = LogoItem.objects.all()
    contact_info = ContactInfo.objects.all()
    social_links = SocialLink.objects.all()

    return render(
        request,
        "content/index.html",
        {
            "settings": settings,
            "nav_links": nav_links,
            "section_headings": section_headings,
            "services": services,
            "portfolios": portfolios,
            "education": education,
            "skills_left": skills_left,
            "skills_right": skills_right,
            "logos": logos,
            "contact_info": contact_info,
            "social_links": social_links,
        },
    )

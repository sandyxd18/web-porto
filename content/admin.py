from django.contrib import admin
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


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    fieldsets = (
        ("Brand", {"fields": ("brand_name",)}),
        ("Hero", {"fields": ("pre_title", "hero_name", "hero_name_highlight", "hero_intro", "hero_image")}),
        ("Page", {"fields": ("page_title",)}),
        ("Resume", {"fields": ("resume_file",)}),
        ("Footer", {"fields": ("footer_copyright", "footer_credit_name", "footer_credit_url", "footer_design_credit")}),
    )

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(SectionHeading)
class SectionHeadingAdmin(admin.ModelAdmin):
    list_display = ("name", "pre_title", "title", "order")
    list_editable = ("order",)
    prepopulated_fields = {"name": ("title",)}


@admin.register(NavLink)
class NavLinkAdmin(admin.ModelAdmin):
    list_display = ("label", "url", "is_external", "order")
    list_editable = ("order",)


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("title", "order")
    list_editable = ("order",)


@admin.register(Portfolio)
class PortfolioAdmin(admin.ModelAdmin):
    list_display = ("title", "order")
    list_editable = ("order",)


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ("title", "years", "order")
    list_editable = ("order",)


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "column", "order")
    list_editable = ("column", "order")
    list_filter = ("column",)


@admin.register(LogoItem)
class LogoItemAdmin(admin.ModelAdmin):
    list_display = ("name", "width", "order")
    list_editable = ("order",)


@admin.register(ContactInfo)
class ContactInfoAdmin(admin.ModelAdmin):
    list_display = ("label", "value", "order")
    list_editable = ("order",)


@admin.register(SocialLink)
class SocialLinkAdmin(admin.ModelAdmin):
    list_display = ("name", "url", "order")
    list_editable = ("order",)

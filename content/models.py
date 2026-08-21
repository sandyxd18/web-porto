from django.db import models


class SingletonModel(models.Model):
    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        pass

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class SiteSettings(SingletonModel):
    brand_name = models.CharField(max_length=120, default="SXD")
    pre_title = models.CharField(max_length=120, default="My name is")
    hero_name = models.CharField(max_length=120, default="Sandy")
    hero_name_highlight = models.CharField(max_length=120, default="Hidayatullah")
    hero_intro = models.TextField(
        default=(
            "I am a Computer Engineering student with more than 1 year of experience in the field of network and server infrastructure. "
            "Currently I am studying at Telkom University."
        )
    )
    hero_image = models.FileField(upload_to="hero", blank=True, null=True)
    page_title = models.CharField(max_length=120, default="Sandy Hidayatullah - IT Operation Engineer")
    resume_file = models.FileField(upload_to="resumes", blank=True, null=True)
    footer_copyright = models.CharField(
        max_length=200,
        default="Copyright 2025 All rights reserved | This website is made by",
    )
    footer_credit_name = models.CharField(max_length=120, default="Night Coder")
    footer_credit_url = models.URLField(default="https://youtube.com/@nightcoder20?si=Y2EhePVi4apNvtmI")
    footer_design_credit = models.CharField(max_length=120, default="Re-Design by Manifest_Team")

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"

    def __str__(self):
        return "Site Settings"


class SectionHeading(models.Model):
    name = models.SlugField(unique=True)
    pre_title = models.CharField(max_length=120, blank=True)
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Section Heading"
        verbose_name_plural = "Section Headings"

    def __str__(self):
        return self.title


class NavLink(models.Model):
    label = models.CharField(max_length=120)
    url = models.CharField(max_length=300)
    is_external = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.label


class Service(models.Model):
    title = models.CharField(max_length=120)
    icon_svg = models.TextField(help_text="SVG path or full SVG markup")
    description = models.TextField()
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class Portfolio(models.Model):
    title = models.CharField(max_length=200)
    image = models.ImageField(upload_to="portfolio_covers")
    tags = models.CharField(
        max_length=300,
        blank=True,
        help_text="Comma-separated tags, e.g. MikroTik, Cisco, Aruba",
    )
    description = models.TextField()
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name_plural = "Portfolios"

    def tag_list(self):
        return [t.strip() for t in self.tags.split(",") if t.strip()]

    def __str__(self):
        return self.title


class Education(models.Model):
    title = models.CharField(max_length=200)
    description = models.CharField(max_length=200)
    years = models.CharField(max_length=120)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name_plural = "Education"

    def __str__(self):
        return self.title


class Skill(models.Model):
    COLUMN_CHOICES = [
        (1, "Left column"),
        (2, "Right column"),
    ]
    name = models.CharField(max_length=120)
    column = models.PositiveSmallIntegerField(choices=COLUMN_CHOICES, default=1)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["column", "order", "id"]

    def __str__(self):
        return self.name


class LogoItem(models.Model):
    name = models.CharField(max_length=120)
    image = models.ImageField(upload_to="logos")
    width = models.PositiveIntegerField(default=128, help_text="Width in pixels")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.name


class ContactInfo(models.Model):
    label = models.CharField(max_length=120)
    value = models.CharField(max_length=300)
    icon_svg = models.TextField(help_text="SVG path or full SVG markup")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Contact Info"
        verbose_name_plural = "Contact Info"

    def __str__(self):
        return self.label


class SocialLink(models.Model):
    name = models.CharField(max_length=120)
    url = models.URLField()
    icon_svg = models.TextField(help_text="SVG path or full SVG markup")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.name

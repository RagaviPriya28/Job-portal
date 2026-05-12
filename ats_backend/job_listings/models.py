"""
Job model for the Job Portal ATS.
Represents job postings created by employers.
"""
import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class Job(models.Model):
    """
    Job posting model.
    Only employers can create and manage job postings.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    employer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='job_listings',
        help_text="The employer who created this job posting"
    )
    title = models.CharField(max_length=255, help_text="Job title")
    description = models.TextField(blank=True, help_text="Detailed job description")
    skills = models.TextField(
        blank=True,
        help_text="Required skills (comma-separated or free text)"
    )
    location = models.CharField(max_length=255, blank=True, help_text="Job location")
    company_name = models.CharField(max_length=255, blank=True, help_text="Company name")
    about_company = models.TextField(blank=True, help_text="About the company")
    is_active = models.BooleanField(
        default=True,
        help_text="Whether the job posting is active and visible"
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'job_listings'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['employer', 'is_active']),
            models.Index(fields=['is_active', 'created_at']),
        ]
        verbose_name = 'Job'
        verbose_name_plural = 'job_listings'
    
    def __str__(self):
        return f"{self.title} - {self.employer.email}"
    
    def soft_delete(self):
        """Soft delete the job by setting is_active to False."""
        self.is_active = False
        self.save(update_fields=['is_active', 'updated_at'])



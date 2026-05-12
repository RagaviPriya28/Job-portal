"""
Interview model for the Job Portal ATS.
Represents scheduled interviews for job job_applications.
"""
import uuid
from django.db import models
from django.utils import timezone
from django.core.exceptions import ValidationError


class InterviewMode(models.TextChoices):
    """Interview mode choices."""
    ONLINE = 'ONLINE', 'Online'
    IN_PERSON = 'IN_PERSON', 'In Person'


class Interview(models.Model):
    """
    Interview model for scheduling candidate interview_management.
    One interview per application (OneToOne relationship).
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.OneToOneField(
        'job_applications.Application',
        on_delete=models.CASCADE,
        related_name='interview',
        help_text="The application this interview is for"
    )
    interview_date = models.DateTimeField(
        help_text="Scheduled date and time for the interview"
    )
    mode = models.CharField(
        max_length=20,
        choices=InterviewMode.choices,
        default=InterviewMode.ONLINE,
        help_text="Interview mode (Online or In Person)"
    )
    meeting_link = models.URLField(
        blank=True,
        null=True,
        help_text="Meeting link for online interviews (e.g., Zoom, Google Meet)"
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'interview_management'
        ordering = ['interview_date']
        indexes = [
            models.Index(fields=['application', 'interview_date']),
            models.Index(fields=['interview_date']),
        ]
        verbose_name = 'Interview'
        verbose_name_plural = 'interview_management'
    
    def __str__(self):
        return f"Interview for {self.application.candidate.email} - {self.application.job.title}"
    
    def clean(self):
        """Validate interview data."""
        super().clean()
        
        # Validate interview date is in the future
        if self.interview_date <= timezone.now():
            raise ValidationError("Interview date must be in the future.")
        
        # Validate meeting link is provided for online interviews
        if self.mode == InterviewMode.ONLINE and not self.meeting_link:
            raise ValidationError("Meeting link is required for online interview_management.")
        
        # Validate application is in SHORTLISTED status
        if self.application.status != 'SHORTLISTED':
            raise ValidationError(
                f"Cannot schedule interview. Application must be in SHORTLISTED status. "
                f"Current status: {self.application.status}"
            )
    
    def save(self, *args, **kwargs):
        """Override save to update application status and validate."""
        # Validate before saving
        self.full_clean()
        
        # Update application status to INTERVIEW if not already
        if self.application.status != 'INTERVIEW':
            self.application.status = 'INTERVIEW'
            self.application.save(update_fields=['status', 'updated_at'])
        
        super().save(*args, **kwargs)



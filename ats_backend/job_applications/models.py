"""
Application model for the Job Portal ATS.
Represents job applications submitted by candidates.
"""
import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings
from django.core.exceptions import ValidationError


class ApplicationStatus(models.TextChoices):
    """Application status choices for ATS workflow."""
    APPLIED = 'APPLIED', 'Applied'
    SHORTLISTED = 'SHORTLISTED', 'Shortlisted'
    INTERVIEW = 'INTERVIEW', 'Interview'
    SELECTED = 'SELECTED', 'Selected'
    REJECTED = 'REJECTED', 'Rejected'


class Application(models.Model):
    """
    Job application model.
    Represents a candidate's application to a job posting.
    Includes resume upload and ATS status tracking.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job = models.ForeignKey(
        'job_listings.Job',
        on_delete=models.CASCADE,
        related_name='job_applications',
        help_text="The job this application is for"
    )
    candidate = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='job_applications',
        help_text="The candidate who submitted this application"
    )
    # Candidate details for the application
    first_name = models.CharField(max_length=100, blank=True, default='', help_text="Candidate's first name")
    last_name = models.CharField(max_length=100, blank=True, default='', help_text="Candidate's last name")
    email = models.EmailField(blank=True, default='', help_text="Candidate's email address")
    phone = models.CharField(max_length=20, blank=True, default='', help_text="Candidate's phone number")
    location = models.CharField(max_length=255, blank=True, default='', help_text="Candidate's current location")
    current_salary = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Candidate's current salary"
    )
    expected_salary = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Candidate's expected salary"
    )
    resume = models.FileField(
        upload_to='resumes/%Y/%m/%d/',
        help_text="Candidate's resume (PDF, DOC, or DOCX)"
    )
    status = models.CharField(
        max_length=20,
        choices=ApplicationStatus.choices,
        default=ApplicationStatus.APPLIED,
        help_text="Current status in the ATS workflow"
    )
    application_date = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'job_applications'
        ordering = ['-application_date']
        unique_together = [['job', 'candidate']]  # Prevent duplicate applications
        indexes = [
            models.Index(fields=['job', 'candidate']),
            models.Index(fields=['candidate', 'status']),
            models.Index(fields=['job', 'status']),
        ]
        verbose_name = 'Application'
        verbose_name_plural = 'job_applications'
    
    def __str__(self):
        return f"{self.candidate.email} - {self.job.title} ({self.status})"
    
    def clean(self):
        """Validate application data."""
        super().clean()
        
        # Ensure candidate is actually a candidate
        if self.candidate.role != 'CANDIDATE':
            raise ValidationError("Only candidates can apply for job_listings.")
        
        # Ensure job is active
        if not self.job.is_active:
            raise ValidationError("Cannot apply to inactive job postings.")
    
    def can_transition_to(self, new_status):
        """
        Check if status transition is valid.
        
        Allowed transitions:
        - APPLIED → SHORTLISTED | REJECTED
        - SHORTLISTED → INTERVIEW | REJECTED
        - INTERVIEW → SELECTED | REJECTED
        """
        current = self.status
        valid_transitions = {
            ApplicationStatus.APPLIED: [ApplicationStatus.SHORTLISTED, ApplicationStatus.REJECTED],
            ApplicationStatus.SHORTLISTED: [ApplicationStatus.INTERVIEW, ApplicationStatus.REJECTED],
            ApplicationStatus.INTERVIEW: [ApplicationStatus.SELECTED, ApplicationStatus.REJECTED],
        }
        
        # Once selected or rejected, no further transitions
        if current in [ApplicationStatus.SELECTED, ApplicationStatus.REJECTED]:
            return False
        
        return new_status in valid_transitions.get(current, [])
    
    def update_status(self, new_status, user):
        """
        Update application status with validation.
        
        Args:
            new_status: The new status to transition to
            user: The user making the update (must be employer or admin)
        
        Raises:
            ValidationError: If transition is invalid or user is unauthorized
        """
        if user.role not in ['EMPLOYER', 'ADMIN']:
            raise ValidationError("Only employers and admins can update application status.")
        
        # Verify employer owns the job
        if user.role == 'EMPLOYER' and self.job.employer != user:
            raise ValidationError("You can only update applications for your own job postings.")
        
        if not self.can_transition_to(new_status):
            raise ValidationError(
                f"Invalid status transition from {self.status} to {new_status}."
            )
        
        self.status = new_status
        self.save(update_fields=['status', 'updated_at'])



"""
Utility functions for application email notifications.
"""
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags


def send_application_status_change_email(application, old_status, new_status, extra_data=None):
    """
    Send email notification when application status changes.
    
    Args:
        application: Application instance
        old_status: Previous status
        new_status: New status
        extra_data: Optional dict with extra context like interview details
    
    Returns:
        bool: True if email sent successfully, False otherwise
    """
    if extra_data is None:
        extra_data = {}
        
    try:
        candidate = application.candidate
        job = application.job
        employer = job.employer
        
        # Status-specific subject and context
        status_messages = {
            'SHORTLISTED': {
                'subject': 'Congratulations! Your Application Has Been Shortlisted',
                'message': 'We are pleased to inform you that your application has been shortlisted.',
            },
            'INTERVIEW': {
                'subject': 'Interview Scheduled - Application Update',
                'message': 'Your application has progressed to the interview stage.',
            },
            'SELECTED': {
                'subject': 'Congratulations! You Have Been Selected',
                'message': 'We are delighted to inform you that you have been selected for this position!',
            },
            'REJECTED': {
                'subject': 'Application Status Update',
                'message': 'Thank you for your interest. We regret to inform you that your application was not selected at this time.',
            },
        }
        
        status_info = status_messages.get(new_status, {
            'subject': 'Application Status Update',
            'message': 'Your application status has been updated.',
        })
        
        subject = f"{status_info['subject']} - {job.title}"
        
        # Prepare email context
        context = {
            'candidate_name': application.first_name or candidate.name,
            'job_title': job.title,
            'company_name': employer.name,
            'old_status': old_status,
            'new_status': new_status,
            'status_display': application.get_status_display(),
            'message': status_info['message'],
            'support_email': settings.DEFAULT_FROM_EMAIL,
            **extra_data
        }
        
        # Render HTML email template
        html_message = render_to_string('job_applications/email_status_change.html', context)
        plain_message = strip_tags(html_message)
        
        # Send email to candidate
        send_mail(
            subject=subject,
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[application.email or candidate.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        return True
    except Exception as e:
        # Log error in production (you can use Django logging)
        print(f"Error sending application status change email: {str(e)}")
        return False



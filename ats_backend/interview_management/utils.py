"""
Utility functions for interview email notifications.
"""
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags


def send_interview_scheduled_email(interview):
    """
    Send email notification when an interview is scheduled.
    
    Args:
        interview: Interview instance
    
    Returns:
        bool: True if email sent successfully, False otherwise
    """
    try:
        application = interview.application
        candidate = application.candidate
        job = application.job
        employer = job.employer
        
        subject = f"Interview Scheduled - {job.title}"
        
        # Prepare email context
        context = {
            'candidate_name': candidate.name,
            'job_title': job.title,
            'company_name': employer.name,
            'interview_date': interview.interview_date,
            'interview_mode': interview.get_mode_display(),
            'meeting_link': interview.meeting_link,
            'is_online': interview.mode == 'ONLINE',
        }
        
        # Render HTML email template
        html_message = render_to_string('interview_management/email_interview_scheduled.html', context)
        plain_message = strip_tags(html_message)
        
        # Send email
        send_mail(
            subject=subject,
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[candidate.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        return True
    except Exception as e:
        # Log error in production (you can use Django logging)
        print(f"Error sending interview scheduled email: {str(e)}")
        return False


def send_interview_updated_email(interview):
    """
    Send email notification when an interview is updated.
    
    Args:
        interview: Interview instance
    
    Returns:
        bool: True if email sent successfully, False otherwise
    """
    try:
        application = interview.application
        candidate = application.candidate
        job = application.job
        employer = job.employer
        
        subject = f"Interview Updated - {job.title}"
        
        # Prepare email context
        context = {
            'candidate_name': candidate.name,
            'job_title': job.title,
            'company_name': employer.name,
            'interview_date': interview.interview_date,
            'interview_mode': interview.get_mode_display(),
            'meeting_link': interview.meeting_link,
            'is_online': interview.mode == 'ONLINE',
        }
        
        # Render HTML email template
        html_message = render_to_string('interview_management/email_interview_updated.html', context)
        plain_message = strip_tags(html_message)
        
        # Send email
        send_mail(
            subject=subject,
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[candidate.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        return True
    except Exception as e:
        # Log error in production (you can use Django logging)
        print(f"Error sending interview updated email: {str(e)}")
        return False



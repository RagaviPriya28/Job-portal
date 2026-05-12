"""
Utility functions for password reset and email notifications.
"""
import socket
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from .models import User


def send_password_reset_email(user, reset_token, reset_url):
    """
    Send password reset email to user using Brevo SMTP.
    
    Args:
        user: User instance
        reset_token: Password reset token
        reset_url: Full URL for password reset
    
    Returns:
        bool: True if email sent successfully, False otherwise
    
    Raises:
        Exception: If email sending fails
    """
    try:
        subject = "Password Reset Request - Job Portal ATS"
        
        # Prepare email context
        context = {
            'user_name': user.name,
            'reset_url': reset_url,
            'reset_token': reset_token,
            'support_email': settings.DEFAULT_FROM_EMAIL,
        }
        
        # Render HTML email template
        html_message = render_to_string('user_auth/email_password_reset.html', context)
        plain_message = strip_tags(html_message)
        
        # Brevo SMTP Configuration
        smtp_host = settings.EMAIL_HOST  # smtp-relay.brevo.com
        smtp_port = settings.EMAIL_PORT  # 465 (SSL) or 587 (TLS)
        smtp_user = settings.EMAIL_HOST_USER
        smtp_password = settings.EMAIL_HOST_PASSWORD
        use_ssl = getattr(settings, 'EMAIL_USE_SSL', False)
        use_tls = getattr(settings, 'EMAIL_USE_TLS', False)
        timeout = 30  # Default timeout in seconds
        
        # Create message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = settings.DEFAULT_FROM_EMAIL
        msg['To'] = user.email
        
        # Attach both plain text and HTML versions
        part1 = MIMEText(plain_message, 'plain')
        part2 = MIMEText(html_message, 'html')
        msg.attach(part1)
        msg.attach(part2)
        
        # Connect to Brevo SMTP server
        try:
            # Port 465 uses SSL, port 587 uses TLS
            if use_ssl or smtp_port == 465:
                # Create SMTP_SSL connection for port 465
                server = smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=timeout)
            else:
                # Create SMTP connection for port 587 with TLS
                server = smtplib.SMTP(smtp_host, smtp_port, timeout=timeout)
                if use_tls:
                    server.starttls()
            
            server.set_debuglevel(0)  # Set to 1 for debugging
            
            # Login with credentials
            server.login(smtp_user, smtp_password)
            
            # Send email
            server.send_message(msg)
            
            # Close connection
            server.quit()
            
            return True
            
        except socket.timeout as e:
            error_msg = f"SMTP connection timeout to {smtp_host}:{smtp_port}. Check your network connection and firewall settings."
            print(f"Error sending password reset email: {error_msg}")
            raise Exception(error_msg)
        except socket.gaierror as e:
            error_msg = f"Cannot resolve SMTP host '{smtp_host}'. Check your EMAIL_HOST setting and network connection."
            print(f"Error sending password reset email: {error_msg}")
            raise Exception(error_msg)
        except smtplib.SMTPAuthenticationError as e:
            error_msg = f"SMTP authentication failed. Please verify your Brevo SMTP credentials are correct."
            print(f"Error sending password reset email: {error_msg}")
            print(f"Details: {str(e)}")
            raise Exception(error_msg)
        except smtplib.SMTPException as e:
            error_msg = f"SMTP error occurred: {str(e)}"
            print(f"Error sending password reset email: {error_msg}")
            raise Exception(error_msg)
            
    except Exception as e:
        # Log error in production (you can use Django logging)
        error_msg = f"Failed to send email: {str(e)}"
        print(f"Error sending password reset email: {error_msg}")
        raise Exception(error_msg)


def generate_password_reset_token(user):
    """
    Generate a password reset token for the user.
    
    Args:
        user: User instance
    
    Returns:
        tuple: (token, uidb64) for password reset
    """
    token = default_token_generator.make_token(user)
    uidb64 = urlsafe_base64_encode(force_bytes(user.pk))
    return token, uidb64



"""
Management command to verify Brevo SMTP credentials in use and test connection.
Run: python manage.py check_email
"""
import smtplib
import socket
from django.core.management.base import BaseCommand
from django.conf import settings


def mask(s: str, show_head: int = 4, show_tail: int = 4) -> str:
    if not s or len(s) <= show_head + show_tail:
        return "***"
    return f"{s[:show_head]}...{s[-show_tail:]}"


class Command(BaseCommand):
    help = "Verify which Brevo SMTP credentials are used and test SMTP connect + login."

    def handle(self, *args, **options):
        host = getattr(settings, "EMAIL_HOST", "")
        port = getattr(settings, "EMAIL_PORT", 0)
        user = getattr(settings, "EMAIL_HOST_USER", "")
        password = getattr(settings, "EMAIL_HOST_PASSWORD", "")
        use_ssl = getattr(settings, "EMAIL_USE_SSL", False)
        use_tls = getattr(settings, "EMAIL_USE_TLS", False)
        from_email = getattr(settings, "DEFAULT_FROM_EMAIL", "")

        self.stdout.write("Brevo SMTP configuration in use:")
        self.stdout.write(f"  EMAIL_HOST         = {host!r}")
        self.stdout.write(f"  EMAIL_PORT         = {port}")
        self.stdout.write(f"  EMAIL_USE_SSL      = {use_ssl}  (use for port 465)")
        self.stdout.write(f"  EMAIL_USE_TLS      = {use_tls}  (use for port 587)")
        self.stdout.write(f"  EMAIL_HOST_USER    = {user!r}")
        self.stdout.write(f"  EMAIL_HOST_PASSWORD= {mask(password) if password else '(empty)'!r}")
        self.stdout.write(f"  DEFAULT_FROM_EMAIL = {from_email!r}")

        # Validation hints
        if not user or not password:
            self.stdout.write(self.style.ERROR(
                "\nMissing EMAIL_HOST_USER or EMAIL_HOST_PASSWORD. "
                "Set SMTP_USER/SMTP_PASS (or EMAIL_HOST_USER/EMAIL_HOST_PASSWORD) in .env."
            ))
            return
        if not password.startswith("xsmtpsib-"):
            self.stdout.write(self.style.WARNING(
                "\nPassword should be an SMTP key (xsmtpsib-...), NOT an API key (xkeysib-...). "
                "Use the key from Brevo: Settings > SMTP & API > SMTP."
            ))
        if port == 587 and use_ssl:
            self.stdout.write(self.style.WARNING(
                "\nPort 587 uses STARTTLS (TLS), not SSL. Use port 465 for SSL."
            ))
        if port == 465 and use_tls and not use_ssl:
            self.stdout.write(self.style.WARNING(
                "\nPort 465 uses SSL, not STARTTLS."
            ))

        self.stdout.write("\nTesting SMTP connection and login...")
        try:
            if use_ssl or port == 465:
                server = smtplib.SMTP_SSL(host, port, timeout=15)
            else:
                server = smtplib.SMTP(host, port, timeout=15)
                if use_tls:
                    server.starttls()
            server.login(user, password)
            server.quit()
            self.stdout.write(self.style.SUCCESS("SMTP connect + login OK."))
        except socket.timeout:
            self.stdout.write(self.style.ERROR(
                f"Timeout connecting to {host}:{port}. Check network/firewall."
            ))
        except socket.gaierror:
            self.stdout.write(self.style.ERROR(
                f"Cannot resolve host {host!r}. Check EMAIL_HOST / SMTP_HOST."
            ))
        except smtplib.SMTPAuthenticationError as e:
            self.stdout.write(self.style.ERROR(
                "SMTP authentication failed (535). Check:\n"
                "  - SMTP_USER / EMAIL_HOST_USER: use SMTP login from Brevo SMTP page.\n"
                "  - SMTP_PASS / EMAIL_HOST_PASSWORD: use SMTP key (xsmtpsib-...), NOT API key (xkeysib-...).\n"
                "  - Regenerate keys at Brevo: Settings > SMTP & API > SMTP."
            ))
            self.stdout.write(f"  Server reply: {e}")
        except smtplib.SMTPException as e:
            self.stdout.write(self.style.ERROR(f"SMTP error: {e}"))



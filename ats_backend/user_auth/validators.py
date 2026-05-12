"""
Custom password validators for strong password enforcement.
"""
import re
from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _


class StrongPasswordValidator:
    """
    Validate that the password contains:
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one digit
    - At least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)
    """
    
    def __init__(self, min_length=6):
        self.min_length = min_length
    
    def validate(self, password, user=None):
        errors = []
        
        # Check for uppercase letter
        if not re.search(r'[A-Z]', password):
            errors.append(
                ValidationError(
                    _("Password must contain at least one uppercase letter (A-Z)."),
                    code='password_no_upper',
                )
            )
        
        # Check for lowercase letter
        if not re.search(r'[a-z]', password):
            errors.append(
                ValidationError(
                    _("Password must contain at least one lowercase letter (a-z)."),
                    code='password_no_lower',
                )
            )
        
        # Check for digit
        if not re.search(r'\d', password):
            errors.append(
                ValidationError(
                    _("Password must contain at least one digit (0-9)."),
                    code='password_no_digit',
                )
            )
        
        # Check for special character
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]', password):
            errors.append(
                ValidationError(
                    _("Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)."),
                    code='password_no_special',
                )
            )
        
        # Check minimum length
        if len(password) < self.min_length:
            errors.append(
                ValidationError(
                    _("Password must be at least %(min_length)d characters long."),
                    code='password_too_short',
                    params={'min_length': self.min_length},
                )
            )
        
        # Check for common patterns (e.g., "password123", "12345678", etc.)
        common_patterns = [
            r'(.)\1{3,}',  # Same character repeated 4+ times
            r'(012|123|234|345|456|567|678|789|890)',  # Sequential numbers
            r'(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)',  # Sequential letters
        ]
        
        for pattern in common_patterns:
            if re.search(pattern, password.lower()):
                errors.append(
                    ValidationError(
                        _("Password contains common patterns and is too weak. Please use a more complex password."),
                        code='password_common_pattern',
                    )
                )
                break
        
        if errors:
            raise ValidationError(errors)
    
    def get_help_text(self):
        return _(
            "Your password must contain:\n"
            "- At least 6 characters\n"
            "- At least one uppercase letter (A-Z)\n"
            "- At least one lowercase letter (a-z)\n"
            "- At least one digit (0-9)\n"
            "- At least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)\n"
            "- No common patterns or sequences"
        )



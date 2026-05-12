"""
Validators for application and resume upload.
"""
from django.core.exceptions import ValidationError
import os


# Allowed resume file types
ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx']
MAX_RESUME_SIZE = 5 * 1024 * 1024  # 5 MB in bytes


def validate_resume_file(file):
    """
    Validate resume file type and size.
    
    Args:
        file: The uploaded file object
    
    Raises:
        ValidationError: If file is invalid
    """
    # Check file extension
    ext = os.path.splitext(file.name)[1].lower()
    if ext not in ALLOWED_RESUME_EXTENSIONS:
        raise ValidationError(
            f"Invalid file type. Allowed types: {', '.join(ALLOWED_RESUME_EXTENSIONS)}"
        )
    
    # Check file size
    if file.size > MAX_RESUME_SIZE:
        raise ValidationError(
            f"File size exceeds maximum allowed size of {MAX_RESUME_SIZE / (1024 * 1024)} MB."
        )
    
    # Additional check: ensure file is not empty
    if file.size == 0:
        raise ValidationError("Resume file cannot be empty.")



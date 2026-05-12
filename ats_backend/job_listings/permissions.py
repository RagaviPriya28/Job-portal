"""
Custom permissions for job management.
"""
from rest_framework import permissions
from user_auth.permissions import IsEmployer


class IsJobOwner(permissions.BasePermission):
    """
    Permission class to check if the user is the owner of the job.
    Must be used with IsEmployer permission.
    """
    message = "You can only modify your own job postings."
    
    def has_object_permission(self, request, view, obj):
        """Check if the user is the owner of the job."""
        return obj.employer == request.user


class IsJobOwnerOrReadOnly(permissions.BasePermission):
    """
    Permission class for job access:
    - Employers: can only read/modify their own jobs
    - Candidates/Admins: can read all active jobs, cannot modify
    """
    message = "You can only access your own job postings."
    
    def has_permission(self, request, view):
        """Allow read access to all authenticated users."""
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        # For write operations, user must be an employer
        return IsEmployer().has_permission(request, view)
    
    def has_object_permission(self, request, view, obj):
        """
        Check object-level permissions.
        - Employers: can only access their own jobs
        - Candidates/Admins: can read active jobs, cannot modify
        """
        # For employers, they can only access their own jobs
        if request.user.role == 'EMPLOYER':
            return obj.employer == request.user
        
        # For candidates and admins, they can read active jobs
        if request.method in permissions.SAFE_METHODS:
            return obj.is_active or request.user.role == 'ADMIN'
        
        # Only employers can modify jobs
        return False



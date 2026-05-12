"""
Custom permissions for application management.
"""
from rest_framework import permissions
from user_auth.permissions import IsCandidate, IsEmployer, IsAdmin


class IsApplicationOwner(permissions.BasePermission):
    """
    Permission class to check if the user is the owner (candidate) of the application.
    """
    message = "You can only view your own job_applications."
    
    def has_object_permission(self, request, view, obj):
        """Check if the user is the candidate who applied."""
        return obj.candidate == request.user


class IsJobOwner(permissions.BasePermission):
    """
    Permission class to check if the user is the owner of the job.
    """
    message = "You can only view applications for your own job postings."
    
    def has_object_permission(self, request, view, obj):
        """Check if the user is the employer who owns the job."""
        return obj.job.employer == request.user


class CanViewApplication(permissions.BasePermission):
    """
    Permission class for viewing job_applications.
    - Candidates can view their own applications
    - Employers can view applications for their jobs
    - Admins can view all applications
    """
    message = "You do not have permission to view this application."
    
    def has_object_permission(self, request, view, obj):
        """Check if user can view the application."""
        user = request.user
        
        if user.role == 'ADMIN':
            return True
        
        if user.role == 'CANDIDATE':
            return obj.candidate == user
        
        if user.role == 'EMPLOYER':
            return obj.job.employer == user
        
        return False


class CanUpdateApplicationStatus(permissions.BasePermission):
    """
    Permission class for updating application status.
    - Employers can update status for their own jobs
    - Admins can update status for any application
    """
    message = "You do not have permission to update this application status."
    
    def has_object_permission(self, request, view, obj):
        """Check if user can update the application status."""
        user = request.user
        
        if user.role == 'ADMIN':
            return True
        
        if user.role == 'EMPLOYER':
            return obj.job.employer == user
        
        return False



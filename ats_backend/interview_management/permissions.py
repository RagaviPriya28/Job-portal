"""
Custom permissions for interview management.
"""
from rest_framework import permissions
from user_auth.permissions import IsEmployer


class IsInterviewJobOwner(permissions.BasePermission):
    """
    Permission class to check if the user is the owner of the job
    for which the interview is scheduled.
    """
    message = "You can only manage interviews for your own job postings."
    
    def has_object_permission(self, request, view, obj):
        """Check if the user is the employer who owns the job."""
        return obj.application.job.employer == request.user


class CanViewInterview(permissions.BasePermission):
    """
    Permission class for viewing interview_management.
    - Candidates can view interviews for their own applications
    - Employers can view interviews for their jobs
    - Admins can view all interviews
    """
    message = "You do not have permission to view this interview."
    
    def has_object_permission(self, request, view, obj):
        """Check if user can view the interview."""
        user = request.user
        
        if user.role == 'ADMIN':
            return True
        
        if user.role == 'CANDIDATE':
            return obj.application.candidate == user
        
        if user.role == 'EMPLOYER':
            return obj.application.job.employer == user
        
        return False



"""
Custom permissions for role-based access control (RBAC).
These permissions can be used on any API view to restrict access by user role.
"""
from rest_framework import permissions
from .models import UserRole


class IsEmployer(permissions.BasePermission):
    """
    Permission class to check if the user is an EMPLOYER.
    Usage: permission_classes = [IsAuthenticated, IsEmployer]
    """
    message = "Only employers can access this resource."
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role == UserRole.EMPLOYER
        )


class IsCandidate(permissions.BasePermission):
    """
    Permission class to check if the user is a CANDIDATE.
    Usage: permission_classes = [IsAuthenticated, IsCandidate]
    """
    message = "Only candidates can access this resource."
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role == UserRole.CANDIDATE
        )


class IsAdmin(permissions.BasePermission):
    """
    Permission class to check if the user is an ADMIN.
    Usage: permission_classes = [IsAuthenticated, IsAdmin]
    """
    message = "Only administrators can access this resource."
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role == UserRole.ADMIN
        )


class IsEmployerOrAdmin(permissions.BasePermission):
    """
    Permission class to check if the user is an EMPLOYER or ADMIN.
    Useful for endpoints that both employers and admins can access.
    """
    message = "Only employers or administrators can access this resource."
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role in [UserRole.EMPLOYER, UserRole.ADMIN]
        )


class IsCandidateOrAdmin(permissions.BasePermission):
    """
    Permission class to check if the user is a CANDIDATE or ADMIN.
    Useful for endpoints that both candidates and admins can access.
    """
    message = "Only candidates or administrators can access this resource."
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role in [UserRole.CANDIDATE, UserRole.ADMIN]
        )



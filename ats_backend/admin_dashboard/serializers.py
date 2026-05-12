"""
Serializers for admin endpoints.
"""
from rest_framework import serializers
from user_auth.models import User, UserRole
from job_listings.models import Job
from job_applications.models import Application, ApplicationStatus
from interview_management.models import Interview
from .models import AuditLog
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta


class UserListSerializer(serializers.ModelSerializer):
    """Serializer for listing users in admin dashboard."""
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating user status."""
    is_active = serializers.BooleanField()


class JobListSerializer(serializers.ModelSerializer):
    """Serializer for listing jobs in admin dashboard."""
    employer_email = serializers.EmailField(source='employer.email', read_only=True)
    application_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Job
        ref_name = 'AdminJobListSerializer'  # Unique ref_name for Swagger
        fields = [
            'id', 'title', 'employer_email', 'is_active', 
            'created_at', 'updated_at', 'application_count'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_application_count(self, obj):
        return obj.job_applications.count()


class JobStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating job status."""
    is_active = serializers.BooleanField()


class ApplicationListSerializer(serializers.ModelSerializer):
    """Serializer for listing applications in admin dashboard."""
    job_title = serializers.CharField(source='job.title', read_only=True)
    candidate_email = serializers.EmailField(source='candidate.email', read_only=True)
    candidate_name = serializers.CharField(source='candidate.name', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'id', 'job_title', 'candidate_email', 'candidate_name',
            'status', 'application_date', 'updated_at'
        ]
        read_only_fields = ['id', 'application_date', 'updated_at']
        ref_name = 'AdminApplicationListSerializer'  # Unique ref_name for Swagger


class MetricsSerializer(serializers.Serializer):
    """Serializer for admin dashboard metrics."""
    total_users = serializers.IntegerField()
    total_employers = serializers.IntegerField()
    total_candidates = serializers.IntegerField()
    active_jobs = serializers.IntegerField()
    total_jobs = serializers.IntegerField()
    total_applications = serializers.IntegerField()
    interviews_scheduled_today = serializers.IntegerField()
    applications_by_status = serializers.DictField()
    recent_activity = serializers.ListField()


class AnalyticsJobsSerializer(serializers.Serializer):
    """Serializer for job analytics."""
    jobs_posted_per_day = serializers.ListField()
    total_jobs = serializers.IntegerField()
    active_jobs = serializers.IntegerField()
    inactive_jobs = serializers.IntegerField()
    jobs_by_employer = serializers.ListField()


class AnalyticsApplicationsSerializer(serializers.Serializer):
    """Serializer for application analytics."""
    applications_per_day = serializers.ListField()
    applications_per_job = serializers.ListField()
    applications_by_status = serializers.DictField()
    total_applications = serializers.IntegerField()


class AuditLogSerializer(serializers.ModelSerializer):
    """Serializer for audit logs."""
    user_email = serializers.EmailField(source='user.email', read_only=True, allow_null=True)
    user_name = serializers.CharField(source='user.name', read_only=True, allow_null=True)
    
    class Meta:
        model = AuditLog
        fields = [
            'id', 'user_email', 'user_name', 'action', 'entity_type',
            'entity_id', 'description', 'ip_address', 'metadata', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']



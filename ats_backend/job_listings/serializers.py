"""
Serializers for job posting and management.
"""
from rest_framework import serializers
from .models import Job
from user_auth.models import User


class JobCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating job_listings.
    Used for POST and PUT operations.
    """
    class Meta:
        model = Job
        fields = ['id', 'title', 'description', 'skills', 'location', 'company_name', 'about_company', 'is_active']
        read_only_fields = ['id']
    
    def validate_title(self, value):
        """Validate that title is not empty."""
        if not value or not value.strip():
            raise serializers.ValidationError("Title cannot be empty.")
        return value.strip()
    
    def create(self, validated_data):
        """Create a new job and assign the current user as employer."""
        validated_data['employer'] = self.context['request'].user
        return super().create(validated_data)


class JobListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing job_listings.
    Shows essential information for job listings.
    """
    employer_name = serializers.CharField(source='employer.name', read_only=True)
    employer_email = serializers.EmailField(source='employer.email', read_only=True)
    
    class Meta:
        model = Job
        ref_name = 'JobListSerializer'  # Unique ref_name for Swagger
        fields = [
            'id',
            'title',
            'description',
            'skills',
            'location',
            'company_name',
            'about_company',
            'is_active',
            'employer_name',
            'employer_email',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class JobDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for job detail view.
    Includes full job information and employer details.
    """
    employer_name = serializers.CharField(source='employer.name', read_only=True)
    employer_email = serializers.EmailField(source='employer.email', read_only=True)
    is_owner = serializers.SerializerMethodField()
    has_applied = serializers.SerializerMethodField()
    
    class Meta:
        model = Job
        fields = [
            'id',
            'title',
            'description',
            'skills',
            'location',
            'company_name',
            'about_company',
            'is_active',
            'employer',
            'employer_name',
            'employer_email',
            'is_owner',
            'has_applied',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'employer', 'created_at', 'updated_at']
    
    def get_is_owner(self, obj):
        """Check if the current user is the owner of this job."""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.employer == request.user
        return False

    def get_has_applied(self, obj):
        """Check if the current user has already applied to this job."""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            from job_applications.models import Application
            return Application.objects.filter(job=obj, candidate=request.user).exists()
        return False



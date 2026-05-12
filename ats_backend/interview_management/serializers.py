"""
Serializers for interview scheduling and management.
"""
from rest_framework import serializers
from django.utils import timezone
from .models import Interview, InterviewMode
from job_applications.models import Application


class InterviewCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating a new interview.
    Validates application status and interview date.
    """
    application_id = serializers.UUIDField(write_only=True)
    
    class Meta:
        model = Interview
        fields = ['id', 'application_id', 'interview_date', 'mode', 'meeting_link', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def validate_application_id(self, value):
        """Validate that the application exists."""
        try:
            application = Application.objects.select_related('job', 'candidate').get(id=value)
            
            # Check if interview already exists
            if hasattr(application, 'interview'):
                raise serializers.ValidationError(
                    "An interview has already been scheduled for this application."
                )
            
            # Validate application status
            if application.status != 'SHORTLISTED':
                raise serializers.ValidationError(
                    f"Cannot schedule interview. Application must be in SHORTLISTED status. "
                    f"Current status: {application.status}"
                )
            
            return value
        except Application.DoesNotExist:
            raise serializers.ValidationError("Application not found.")
    
    def validate_interview_date(self, value):
        """Validate that interview date is in the future."""
        if value <= timezone.now():
            raise serializers.ValidationError("Interview date must be in the future.")
        return value
    
    def validate(self, attrs):
        """Validate interview data."""
        # Validate meeting link for online interviews
        if attrs.get('mode') == InterviewMode.ONLINE and not attrs.get('meeting_link'):
            raise serializers.ValidationError({
                'meeting_link': 'Meeting link is required for online interview_management.'
            })
        
        return attrs
    
    def create(self, validated_data):
        """Create a new interview and update application status."""
        application_id = validated_data.pop('application_id')
        application = Application.objects.select_related('job', 'candidate').get(id=application_id)
        
        interview = Interview.objects.create(
            application=application,
            **validated_data
        )
        
        return interview


class InterviewUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating interview details.
    """
    class Meta:
        model = Interview
        fields = ['interview_date', 'mode', 'meeting_link']
    
    def validate_interview_date(self, value):
        """Validate that interview date is in the future."""
        if value <= timezone.now():
            raise serializers.ValidationError("Interview date must be in the future.")
        return value
    
    def validate(self, attrs):
        """Validate interview data."""
        # Validate meeting link for online interviews
        mode = attrs.get('mode', self.instance.mode if self.instance else None)
        meeting_link = attrs.get('meeting_link', self.instance.meeting_link if self.instance else None)
        
        if mode == InterviewMode.ONLINE and not meeting_link:
            raise serializers.ValidationError({
                'meeting_link': 'Meeting link is required for online interview_management.'
            })
        
        return attrs


class InterviewListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing interview_management.
    Shows essential information for interview lists.
    """
    job_title = serializers.CharField(source='application.job.title', read_only=True)
    job_location = serializers.CharField(source='application.job.location', read_only=True)
    candidate_name = serializers.CharField(source='application.candidate.name', read_only=True)
    candidate_email = serializers.EmailField(source='application.candidate.email', read_only=True)
    employer_name = serializers.CharField(source='application.job.employer.name', read_only=True)
    application_status = serializers.CharField(source='application.status', read_only=True)
    
    class Meta:
        model = Interview
        fields = [
            'id',
            'job_title',
            'job_location',
            'candidate_name',
            'candidate_email',
            'employer_name',
            'application_status',
            'interview_date',
            'mode',
            'meeting_link',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class InterviewDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for interview detail view.
    Includes full interview and application information.
    """
    job_title = serializers.CharField(source='application.job.title', read_only=True)
    job_description = serializers.CharField(source='application.job.description', read_only=True)
    job_location = serializers.CharField(source='application.job.location', read_only=True)
    candidate_name = serializers.CharField(source='application.candidate.name', read_only=True)
    candidate_email = serializers.EmailField(source='application.candidate.email', read_only=True)
    employer_name = serializers.CharField(source='application.job.employer.name', read_only=True)
    employer_email = serializers.EmailField(source='application.job.employer.email', read_only=True)
    application_status = serializers.CharField(source='application.status', read_only=True)
    can_update = serializers.SerializerMethodField()
    
    class Meta:
        model = Interview
        fields = [
            'id',
            'application',
            'job_title',
            'job_description',
            'job_location',
            'candidate_name',
            'candidate_email',
            'employer_name',
            'employer_email',
            'application_status',
            'interview_date',
            'mode',
            'meeting_link',
            'created_at',
            'updated_at',
            'can_update'
        ]
        read_only_fields = ['id', 'application', 'created_at', 'updated_at']
    
    def get_can_update(self, obj):
        """Check if current user can update the interview."""
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        
        user = request.user
        if user.role == 'ADMIN':
            return True
        if user.role == 'EMPLOYER' and obj.application.job.employer == user:
            return True
        return False



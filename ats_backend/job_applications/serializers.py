"""
Serializers for job applications and resume upload.
"""
from rest_framework import serializers
from django.core.exceptions import ValidationError
from .models import Application, ApplicationStatus
from .validators import validate_resume_file
from job_listings.models import Job


class ApplicationCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating a new job application.
    Handles resume upload and candidate details validation.
    """
    job_id = serializers.UUIDField(write_only=True)
    first_name = serializers.CharField(max_length=100, required=True)
    last_name = serializers.CharField(max_length=100, required=True)
    email = serializers.EmailField(required=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    location = serializers.CharField(max_length=255, required=False, allow_blank=True)
    current_salary = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        required=False,
        allow_null=True
    )
    expected_salary = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        required=False,
        allow_null=True
    )
    resume = serializers.FileField(validators=[validate_resume_file], required=True)
    
    class Meta:
        model = Application
        fields = [
            'id',
            'job_id',
            'first_name',
            'last_name',
            'email',
            'phone',
            'location',
            'current_salary',
            'expected_salary',
            'resume',
            'status',
            'application_date'
        ]
        read_only_fields = ['id', 'status', 'application_date']
    
    def validate_job_id(self, value):
        """Validate that the job exists and is active."""
        try:
            job = Job.objects.get(id=value)
            if not job.is_active:
                raise serializers.ValidationError("Cannot apply to inactive job postings.")
            return value
        except Job.DoesNotExist:
            raise serializers.ValidationError("Job not found.")
    
    def validate_email(self, value):
        """Validate email format."""
        return value.lower().strip()
    
    def validate_phone(self, value):
        """Validate phone number if provided."""
        if value:
            # Remove common phone number formatting
            value = value.replace('-', '').replace(' ', '').replace('(', '').replace(')', '')
        return value
    
    def validate_current_salary(self, value):
        """Validate current salary is positive if provided."""
        if value is not None and value < 0:
            raise serializers.ValidationError("Current salary cannot be negative.")
        return value
    
    def validate_expected_salary(self, value):
        """Validate expected salary is positive if provided."""
        if value is not None and value < 0:
            raise serializers.ValidationError("Expected salary cannot be negative.")
        return value
    
    def validate(self, attrs):
        """Validate application data."""
        # Ensure user is a candidate
        user = self.context['request'].user
        if user.role != 'CANDIDATE':
            raise serializers.ValidationError("Only candidates can apply for job_listings.")
        
        # Check for duplicate application
        job_id = attrs['job_id']
        if Application.objects.filter(job_id=job_id, candidate=user).exists():
            raise serializers.ValidationError(
                "You have already applied for this job."
            )
        
        return attrs
    
    def create(self, validated_data):
        """Create a new application with candidate details."""
        job_id = validated_data.pop('job_id')
        job = Job.objects.get(id=job_id)
        
        application = Application.objects.create(
            job=job,
            candidate=self.context['request'].user,
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            email=validated_data['email'],
            phone=validated_data.get('phone', ''),
            location=validated_data.get('location', ''),
            current_salary=validated_data.get('current_salary'),
            expected_salary=validated_data.get('expected_salary'),
            resume=validated_data['resume']
        )
        
        return application


class ApplicationListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing job_applications.
    Shows essential information for application lists.
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    job_location = serializers.CharField(source='job.location', read_only=True)
    candidate_name = serializers.CharField(source='candidate.name', read_only=True)
    candidate_email = serializers.EmailField(source='candidate.email', read_only=True)
    full_name = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Application
        ref_name = 'ApplicationListSerializer'  # Unique ref_name for Swagger
        fields = [
            'id',
            'job',
            'job_title',
            'job_location',
            'candidate',
            'candidate_name',
            'candidate_email',
            'first_name',
            'last_name',
            'full_name',
            'email',
            'phone',
            'location',
            'current_salary',
            'expected_salary',
            'resume_url',
            'status',
            'application_date',
            'updated_at'
        ]
        read_only_fields = ['id', 'application_date', 'updated_at']
    
    def get_full_name(self, obj):
        """Return full name of the candidate."""
        return f"{obj.first_name} {obj.last_name}"
    
    def get_resume_url(self, obj):
        """Return the resume file URL."""
        request = self.context.get('request')
        if obj.resume and request:
            return request.build_absolute_uri(obj.resume.url)
        return None


class ApplicationDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for application detail view.
    Includes full application information.
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    job_description = serializers.CharField(source='job.description', read_only=True)
    job_skills = serializers.CharField(source='job.skills', read_only=True)
    job_location = serializers.CharField(source='job.location', read_only=True)
    employer_name = serializers.CharField(source='job.employer.name', read_only=True)
    employer_email = serializers.EmailField(source='job.employer.email', read_only=True)
    candidate_name = serializers.CharField(source='candidate.name', read_only=True)
    candidate_email = serializers.EmailField(source='candidate.email', read_only=True)
    full_name = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()
    can_update_status = serializers.SerializerMethodField()
    allowed_status_transitions = serializers.SerializerMethodField()
    
    class Meta:
        model = Application
        fields = [
            'id',
            'job',
            'job_title',
            'job_description',
            'job_skills',
            'job_location',
            'employer_name',
            'employer_email',
            'candidate',
            'candidate_name',
            'candidate_email',
            'first_name',
            'last_name',
            'full_name',
            'email',
            'phone',
            'location',
            'current_salary',
            'expected_salary',
            'resume',
            'resume_url',
            'status',
            'application_date',
            'updated_at',
            'can_update_status',
            'allowed_status_transitions'
        ]
        read_only_fields = ['id', 'job', 'candidate', 'resume', 'application_date', 'updated_at']
    
    def get_full_name(self, obj):
        """Return full name of the candidate."""
        return f"{obj.first_name} {obj.last_name}"
    
    def get_resume_url(self, obj):
        """Return the resume file URL."""
        request = self.context.get('request')
        if obj.resume and request:
            return request.build_absolute_uri(obj.resume.url)
        return None
    
    def get_can_update_status(self, obj):
        """Check if current user can update the application status."""
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        
        user = request.user
        if user.role == 'ADMIN':
            return True
        if user.role == 'EMPLOYER' and obj.job.employer == user:
            return True
        return False
    
    def get_allowed_status_transitions(self, obj):
        """Return list of allowed status transitions."""
        transitions = {
            ApplicationStatus.APPLIED: [ApplicationStatus.SHORTLISTED, ApplicationStatus.REJECTED],
            ApplicationStatus.SHORTLISTED: [ApplicationStatus.INTERVIEW, ApplicationStatus.REJECTED],
            ApplicationStatus.INTERVIEW: [ApplicationStatus.SELECTED, ApplicationStatus.REJECTED],
        }
        return transitions.get(obj.status, [])


class ApplicationStatusUpdateSerializer(serializers.Serializer):
    """
    Serializer for updating application status.
    Validates status transitions according to ATS workflow.
    Also accepts interview details for scheduling.
    """
    status = serializers.ChoiceField(choices=ApplicationStatus.choices)
    interview_date = serializers.CharField(required=False, allow_blank=True)
    interview_time = serializers.CharField(required=False, allow_blank=True)
    interview_link = serializers.CharField(required=False, allow_blank=True)
    interview_notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate_status(self, value):
        """Validate the new status value."""
        return value
    
    def update(self, instance, validated_data):
        """Update application status with validation."""
        new_status = validated_data['status']
        user = self.context['request'].user
        
        # Use model method for status update validation
        from django.core.exceptions import ValidationError as DjangoValidationError
        try:
            instance.update_status(new_status, user)
        except DjangoValidationError as e:
            raise serializers.ValidationError({"status": list(e.messages) if hasattr(e, 'messages') else str(e)})
            
        return instance



"""
Views for job application and ATS management.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.exceptions import PermissionDenied, NotFound
from django.db.models import Q
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from .models import Application
from .serializers import (
    ApplicationCreateSerializer,
    ApplicationListSerializer,
    ApplicationDetailSerializer,
    ApplicationStatusUpdateSerializer
)
from .permissions import (
    CanViewApplication,
    CanUpdateApplicationStatus
)
from .utils import send_application_status_change_email
from user_auth.permissions import IsCandidate, IsEmployer
from job_listings.models import Job


class ApplicationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for job application management.
    
    Endpoints:
    - POST /api/job_applications/apply/ - Apply to a job (candidate only)
    - GET /api/job_applications/my/ - Candidate's applications
    - GET /api/job_applications/job/:job_id/ - Employer views applications for a job
    - PATCH /api/job_applications/:id/status/ - Update application status (employer/admin)
    """
    queryset = Application.objects.all()
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]  # Support file uploads
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action == 'apply':
            return ApplicationCreateSerializer
        elif self.action == 'update_status':
            return ApplicationStatusUpdateSerializer
        elif self.action == 'list' or self.action == 'retrieve':
            if self.action == 'retrieve':
                return ApplicationDetailSerializer
            return ApplicationListSerializer
        return ApplicationListSerializer
    
    def get_queryset(self):
        """
        Filter queryset based on user role and permissions.
        - Candidates: see only their own applications
        - Employers: see applications for their jobs
        - Admins: see all applications
        """
        user = self.request.user
        
        # Check if user is authenticated (for Swagger schema generation)
        if not user.is_authenticated:
            return Application.objects.none()
        
        if user.role == 'CANDIDATE':
            return Application.objects.filter(candidate=user).select_related('job', 'candidate')
        elif user.role == 'EMPLOYER':
            return Application.objects.filter(job__employer=user).select_related('job', 'candidate')
        elif user.role == 'ADMIN':
            return Application.objects.all().select_related('job', 'candidate')
        
        return Application.objects.none()
    
    def get_permissions(self):
        """Return appropriate permissions based on action."""
        if self.action == 'apply':
            return [IsAuthenticated(), IsCandidate()]
        elif self.action == 'update_status':
            return [IsAuthenticated(), CanUpdateApplicationStatus()]
        elif self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return super().get_permissions()
    
    @swagger_auto_schema(
        operation_summary="Apply to a job",
        operation_description="""
        Submit a job application with resume upload.
        
        **Authorization:** Only candidates can apply for job_listings.
        
        **Requirements:**
        - First name and last name (required)
        - Email address (required)
        - Phone number (optional)
        - Location (optional)
        - Current salary (optional)
        - Expected salary (optional)
        - Resume file (PDF, DOC, or DOCX) (required)
        - Maximum file size: 5 MB
        - Cannot apply to the same job twice
        - Job must be active
        
        **Note:** This endpoint requires multipart/form-data content type for file upload.
        """,
        request_body=ApplicationCreateSerializer,
        consumes=['multipart/form-data', 'application/json'],
        responses={
            201: openapi.Response(
                description="Application submitted successfully",
                schema=ApplicationDetailSerializer
            ),
            400: openapi.Response(description="Validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="Only candidates can apply for jobs")
        },
        security=[{'Bearer': []}],
        tags=['job_applications']
    )
    @action(detail=False, methods=['post'], url_path='apply')
    def apply(self, request):
        """Apply to a job (candidate only)."""
        serializer = ApplicationCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        application = serializer.save()
        
        # Return application details
        detail_serializer = ApplicationDetailSerializer(
            application,
            context={'request': request}
        )
        return Response(detail_serializer.data, status=status.HTTP_201_CREATED)
    
    @swagger_auto_schema(
        operation_summary="Get candidate's applications",
        operation_description="""
        Retrieve a list of all applications submitted by the authenticated candidate.
        
        **Authorization:** Candidates can only view their own job_applications.
        """,
        responses={
            200: ApplicationListSerializer(many=True),
            401: openapi.Response(description="Authentication required")
        },
        tags=['job_applications']
    )
    @action(detail=False, methods=['get'], url_path='my')
    def my_applications(self, request):
        """Get candidate's own job_applications."""
        if request.user.role != 'CANDIDATE':
            raise PermissionDenied("Only candidates can view their job_applications.")
        
        applications = Application.objects.filter(candidate=request.user).select_related('job', 'candidate')
        serializer = ApplicationListSerializer(applications, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @swagger_auto_schema(
        operation_summary="Get applications for a job",
        operation_description="""
        Retrieve all applications for a specific job posting.
        
        **Authorization:** Only the job owner (employer) can view applications for their job_listings.
        """,
        responses={
            200: ApplicationListSerializer(many=True),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You can only view applications for your own jobs"),
            404: openapi.Response(description="Job not found")
        },
        security=[{'Bearer': []}],
        tags=['job_applications']
    )
    @action(detail=False, methods=['get'], url_path='job/(?P<job_id>[^/.]+)')
    def job_applications(self, request, job_id=None):
        """Get applications for a specific job (employer only)."""
        if request.user.role not in ['EMPLOYER', 'ADMIN']:
            raise PermissionDenied("Only employers and admins can view job job_applications.")
        
        try:
            job = Job.objects.get(id=job_id)
        except Job.DoesNotExist:
            raise NotFound("Job not found.")
        
        # Verify employer owns the job (unless admin)
        if request.user.role == 'EMPLOYER' and job.employer != request.user:
            raise PermissionDenied("You can only view applications for your own job postings.")
        
        applications = Application.objects.filter(job=job).select_related('job', 'candidate')
        serializer = ApplicationListSerializer(applications, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @swagger_auto_schema(
        operation_summary="Update application status",
        operation_description="""
        Update the status of an application in the ATS workflow.
        
        **Authorization:** Only the job owner (employer) or admin can update status.
        
        **Status Transitions:**
        - APPLIED → SHORTLISTED | REJECTED
        - SHORTLISTED → INTERVIEW | REJECTED
        - INTERVIEW → SELECTED | REJECTED
        
        Invalid transitions will be rejected.
        """,
        request_body=ApplicationStatusUpdateSerializer,
        responses={
            200: openapi.Response(
                description="Status updated successfully",
                schema=ApplicationDetailSerializer
            ),
            400: openapi.Response(description="Invalid status transition or validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You do not have permission to update this application"),
            404: openapi.Response(description="Application not found")
        },
        security=[{'Bearer': []}],
        tags=['job_applications']
    )
    @action(detail=True, methods=['patch'], url_path='status')
    def update_status(self, request, pk=None):
        """Update application status (employer/admin only)."""
        application = self.get_object()
        
        # Store old status before update
        old_status = application.status
        
        # Verify employer owns the job (additional check for extra security)
        if request.user.role == 'EMPLOYER' and application.job.employer != request.user:
            raise PermissionDenied("You can only update application status for your own job postings.")
        
        serializer = ApplicationStatusUpdateSerializer(
            application,
            data=request.data,
            context={'request': request},
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        # Refresh application to get updated status
        application.refresh_from_db()
        new_status = application.status
        
        # Send email notification if status actually changed
        if old_status != new_status:
            try:
                extra_data = {
                    'interview_date': serializer.validated_data.get('interview_date'),
                    'interview_time': serializer.validated_data.get('interview_time'),
                    'interview_link': serializer.validated_data.get('interview_link'),
                    'interview_notes': serializer.validated_data.get('interview_notes'),
                }
                send_application_status_change_email(application, old_status, new_status, extra_data=extra_data)
            except Exception as e:
                # Log error but don't fail the request
                print(f"Error sending application status change email: {str(e)}")
            
            # Log status update in audit log
            try:
                from admin_dashboard.models import AuditLog
                
                def get_client_ip(request):
                    """Get client IP address from request."""
                    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
                    if x_forwarded_for:
                        ip = x_forwarded_for.split(',')[0]
                    else:
                        ip = request.META.get('REMOTE_ADDR')
                    return ip
                
                AuditLog.log_action(
                    user=request.user,
                    action='APPLICATION_STATUS_UPDATED',
                    entity_type='Application',
                    entity_id=application.id,
                    description=f"Application status changed from {old_status} to {new_status} for job '{application.job.title}'",
                    ip_address=get_client_ip(request),
                    metadata={
                        'old_status': old_status,
                        'new_status': new_status,
                        'job_title': application.job.title,
                        'candidate_email': application.candidate.email
                    }
                )
            except Exception as e:
                # Catch any error related to audit logging
                print(f"Error logging action: {e}")
        
        # Return updated application details
        detail_serializer = ApplicationDetailSerializer(
            application,
            context={'request': request}
        )
        return Response(detail_serializer.data, status=status.HTTP_200_OK)
    
    @swagger_auto_schema(
        operation_summary="List applications",
        operation_description="""
        List applications based on user role:
        - Candidates: see their own applications
        - Employers: see applications for their jobs
        - Admins: see all applications
        """,
        responses={
            200: ApplicationListSerializer(many=True),
            401: openapi.Response(description="Authentication required")
        },
        tags=['job_applications']
    )
    def list(self, request, *args, **kwargs):
        """List applications based on user role."""
        return super().list(request, *args, **kwargs)
    
    @swagger_auto_schema(
        operation_summary="Retrieve application details",
        operation_description="""
        Get detailed information about a specific application.
        
        **Authorization:**
        - Candidates can view their own applications
        - Employers can view applications for their jobs
        - Admins can view all applications
        """,
        responses={
            200: ApplicationDetailSerializer,
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You do not have permission to view this application"),
            404: openapi.Response(description="Application not found")
        },
        tags=['job_applications']
    )
    def retrieve(self, request, *args, **kwargs):
        """Retrieve application details."""
        application = self.get_object()
        
        # Check if user has permission to view this application
        permission = CanViewApplication()
        if not permission.has_object_permission(request, self, application):
            raise PermissionDenied("You do not have permission to view this application.")
        
        return super().retrieve(request, *args, **kwargs)



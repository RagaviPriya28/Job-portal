"""
Views for job posting and management.
"""
from django.db.models import Q
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from django.db.models import Q
from .models import Job
from .serializers import (
    JobCreateUpdateSerializer,
    JobListSerializer,
    JobDetailSerializer
)
from .permissions import IsJobOwnerOrReadOnly


def get_client_ip(request):
    """Get client IP address from request."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


class JobViewSet(viewsets.ModelViewSet):
    """
    ViewSet for job posting and management.
    
    - List: GET /api/job_listings/ - List all active jobs (authenticated users)
    - Create: POST /api/job_listings/ - Create a new job (employers only)
    - Retrieve: GET /api/job_listings/:id/ - Get job details
    - Update: PUT /api/job_listings/:id/ - Update job (owner only)
    - Delete: DELETE /api/job_listings/:id/ - Permanently delete job from database (owner only)
    """
    queryset = Job.objects.all()
    permission_classes = [IsAuthenticated, IsJobOwnerOrReadOnly]
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action in ['create', 'update', 'partial_update']:
            return JobCreateUpdateSerializer
        elif self.action == 'list':
            return JobListSerializer
        return JobDetailSerializer
    
    def get_queryset(self):
        """
        Filter queryset based on user role and permissions.
        - Employers: can only see their own jobs (regardless of status)
        - Candidates/Admins: can see all active jobs
        """
        queryset = Job.objects.all()
        
        # Check if user is authenticated (for Swagger schema generation)
        if not self.request.user.is_authenticated:
            return queryset.none()
        
        if self.request.user.role == 'EMPLOYER':
            # Employers can ONLY see their own jobs (including inactive ones)
            queryset = queryset.filter(employer=self.request.user)
        else:
            # Non-employers (candidates, admins) can see all active jobs
            queryset = queryset.filter(is_active=True)
        
        return queryset.select_related('employer')
    
    @swagger_auto_schema(
        operation_summary="List all active jobs",
        operation_description="""
        Retrieve a list of job postings.
        
        - Employers: can only see their own jobs (including inactive ones)
        - Candidates/Admins: can see all active jobs
        """,
        responses={
            200: JobListSerializer(many=True),
            401: openapi.Response(description="Authentication required")
        },
        tags=['job_listings']
    )
    def list(self, request, *args, **kwargs):
        """List all active job_listings."""
        return super().list(request, *args, **kwargs)
    
    @swagger_auto_schema(
        operation_summary="Create a new job posting",
        operation_description="""
        Create a new job posting.
        
        **Authorization:** Only employers can create job_listings.
        The job will be automatically assigned to the authenticated employer.
        """,
        request_body=JobCreateUpdateSerializer,
        responses={
            201: openapi.Response(
                description="Job created successfully",
                schema=JobDetailSerializer
            ),
            400: openapi.Response(description="Validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="Only employers can create jobs")
        },
        security=[{'Bearer': []}],
        tags=['job_listings']
    )
    def create(self, request, *args, **kwargs):
        """Create a new job posting (employers only)."""
        # Check if user is an employer
        if request.user.role != 'EMPLOYER':
            return Response(
                {'error': 'Only employers can create job postings.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        job = serializer.save()
        
        # Log job creation in audit log
        try:
            from admin_dashboard.models import AuditLog
            AuditLog.log_action(
                user=request.user,
                action='JOB_CREATED',
                entity_type='Job',
                entity_id=job.id,
                description=f"Job '{job.title}' created by {request.user.email}",
                ip_address=get_client_ip(request),
                metadata={'job_title': job.title, 'employer_email': request.user.email}
            )
        except ImportError:
            # Admin app not available, skip audit logging
            pass
        
        # Return job details
        detail_serializer = JobDetailSerializer(job, context={'request': request})
        return Response(detail_serializer.data, status=status.HTTP_201_CREATED)
    
    @swagger_auto_schema(
        operation_summary="Retrieve job details",
        operation_description="""
        Get detailed information about a specific job posting.
        
        - Employers: can only view their own jobs (regardless of status)
        - Candidates/Admins: can view all active jobs
        """,
        responses={
            200: JobDetailSerializer,
            401: openapi.Response(description="Authentication required"),
            404: openapi.Response(description="Job not found")
        },
        tags=['job_listings']
    )
    def retrieve(self, request, *args, **kwargs):
        """Retrieve job details."""
        return super().retrieve(request, *args, **kwargs)
    
    @swagger_auto_schema(
        operation_summary="Update job posting",
        operation_description="""
        Update an existing job posting.
        
        **Authorization:** Only the job owner (employer) can update their job_listings.
        """,
        request_body=JobCreateUpdateSerializer,
        responses={
            200: openapi.Response(
                description="Job updated successfully",
                schema=JobDetailSerializer
            ),
            400: openapi.Response(description="Validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You can only modify your own job postings"),
            404: openapi.Response(description="Job not found")
        },
        security=[{'Bearer': []}],
        tags=['job_listings']
    )
    def update(self, request, *args, **kwargs):
        """Update job posting (owner only)."""
        return super().update(request, *args, **kwargs)
    
    @swagger_auto_schema(
        operation_summary="Partially update job posting",
        operation_description="""
        Partially update an existing job posting (PATCH).
        
        **Authorization:** Only the job owner (employer) can update their job_listings.
        """,
        request_body=JobCreateUpdateSerializer,
        responses={
            200: openapi.Response(
                description="Job updated successfully",
                schema=JobDetailSerializer
            ),
            400: openapi.Response(description="Validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You can only modify your own job postings"),
            404: openapi.Response(description="Job not found")
        },
        security=[{'Bearer': []}],
        tags=['job_listings']
    )
    def partial_update(self, request, *args, **kwargs):
        """Partially update job posting (owner only)."""
        return super().partial_update(request, *args, **kwargs)
    
    @swagger_auto_schema(
        operation_summary="Delete job posting",
        operation_description="""
        Permanently delete a job posting from the database.
        
        **Authorization:** Only the job owner (employer) can delete their job_listings.
        The job and all related applications and interviews will be permanently deleted.
        """,
        responses={
            204: openapi.Response(description="Job deleted successfully"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You can only delete your own job postings"),
            404: openapi.Response(description="Job not found")
        },
        security=[{'Bearer': []}],
        tags=['job_listings']
    )
    def destroy(self, request, *args, **kwargs):
        """Permanently delete job from database."""
        job = self.get_object()
        
        # Log job deletion in audit log before deletion
        try:
            from admin_dashboard.models import AuditLog
            AuditLog.log_action(
                user=request.user,
                action='JOB_DELETED',
                entity_type='Job',
                entity_id=job.id,
                description=f"Job '{job.title}' deleted by {request.user.email}",
                ip_address=get_client_ip(request),
                metadata={'job_title': job.title, 'employer_email': request.user.email}
            )
        except ImportError:
            # Admin app not available, skip audit logging
            pass
        
        # Perform hard delete
        job.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)



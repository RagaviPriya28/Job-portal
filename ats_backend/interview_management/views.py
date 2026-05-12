"""
Views for interview scheduling and management.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied, NotFound
from django.db import transaction
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from .models import Interview
from .serializers import (
    InterviewCreateSerializer,
    InterviewUpdateSerializer,
    InterviewListSerializer,
    InterviewDetailSerializer
)
from .permissions import IsInterviewJobOwner, CanViewInterview
from .utils import send_interview_scheduled_email, send_interview_updated_email
from user_auth.permissions import IsEmployer
from job_applications.models import Application


class InterviewViewSet(viewsets.ModelViewSet):
    """
    ViewSet for interview scheduling and management.
    
    Endpoints:
    - POST /api/interview_management/ - Schedule interview (employer only)
    - GET /api/interview_management/my/ - Candidate views their interviews
    - GET /api/interview_management/ - List interviews (filtered by role)
    - GET /api/interview_management/:id/ - Retrieve interview details
    - PUT /api/interview_management/:id/ - Update interview (employer only)
    """
    queryset = Interview.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action == 'create':
            return InterviewCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return InterviewUpdateSerializer
        elif self.action == 'list':
            return InterviewListSerializer
        return InterviewDetailSerializer
    
    def get_queryset(self):
        """
        Filter queryset based on user role and permissions.
        - Candidates: see interviews for their own applications
        - Employers: see interviews for their jobs
        - Admins: see all interviews
        """
        user = self.request.user
        
        # Check if user is authenticated (for Swagger schema generation)
        if not user.is_authenticated:
            return Interview.objects.none()
        
        if user.role == 'CANDIDATE':
            return Interview.objects.filter(
                application__candidate=user
            ).select_related('application', 'application__job', 'application__candidate', 'application__job__employer')
        elif user.role == 'EMPLOYER':
            return Interview.objects.filter(
                application__job__employer=user
            ).select_related('application', 'application__job', 'application__candidate', 'application__job__employer')
        elif user.role == 'ADMIN':
            return Interview.objects.all().select_related(
                'application', 'application__job', 'application__candidate', 'application__job__employer'
            )
        
        return Interview.objects.none()
    
    def get_permissions(self):
        """Return appropriate permissions based on action."""
        if self.action == 'create':
            return [IsAuthenticated(), IsEmployer()]
        elif self.action in ['update', 'partial_update']:
            return [IsAuthenticated(), IsEmployer(), IsInterviewJobOwner()]
        elif self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return super().get_permissions()
    
    @swagger_auto_schema(
        operation_summary="Schedule an interview",
        operation_description="""
        Schedule an interview for a shortlisted application.
        
        **Authorization:** Only employers can schedule interview_management.
        
        **Requirements:**
        - Application must be in SHORTLISTED status
        - Interview date must be in the future
        - Meeting link required for online interviews
        - One interview per application (no duplicates)
        
        **ATS Integration:**
        - Application status will be automatically updated to INTERVIEW
        - Email notification will be sent to the candidate
        """,
        request_body=InterviewCreateSerializer,
        responses={
            201: openapi.Response(
                description="Interview scheduled successfully",
                schema=InterviewDetailSerializer
            ),
            400: openapi.Response(description="Validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="Only employers can schedule interviews")
        },
        security=[{'Bearer': []}],
        tags=['interview_management']
    )
    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """Schedule an interview (employer only)."""
        serializer = InterviewCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        
        # Get application to verify ownership
        application_id = serializer.validated_data['application_id']
        try:
            application = Application.objects.select_related('job', 'job__employer').get(id=application_id)
        except Application.DoesNotExist:
            return Response(
                {'error': 'Application not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Verify employer owns the job
        if application.job.employer != request.user:
            raise PermissionDenied("You can only schedule interviews for applications to your own job postings.")
        
        # Create interview (this will also update application status)
        interview = serializer.save()
        
        # Send email notification after successful creation
        try:
            send_interview_scheduled_email(interview)
        except Exception as e:
            # Log error but don't fail the request
            print(f"Error sending interview scheduled email: {str(e)}")
        
        # Return interview details
        detail_serializer = InterviewDetailSerializer(
            interview,
            context={'request': request}
        )
        return Response(detail_serializer.data, status=status.HTTP_201_CREATED)
    
    @swagger_auto_schema(
        operation_summary="Get candidate's interviews",
        operation_description="""
        Retrieve a list of all interviews for the authenticated candidate.
        
        **Authorization:** Candidates can only view their own interview_management.
        """,
        responses={
            200: InterviewListSerializer(many=True),
            401: openapi.Response(description="Authentication required")
        },
        tags=['interview_management']
    )
    @action(detail=False, methods=['get'], url_path='my')
    def my_interviews(self, request):
        """Get candidate's own interview_management."""
        if request.user.role != 'CANDIDATE':
            raise PermissionDenied("Only candidates can view their interview_management.")
        
        interviews = Interview.objects.filter(
            application__candidate=request.user
        ).select_related('application', 'application__job', 'application__candidate', 'application__job__employer')
        
        serializer = InterviewListSerializer(interviews, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @swagger_auto_schema(
        operation_summary="Update interview details",
        operation_description="""
        Update an existing interview.
        
        **Authorization:** Only the job owner (employer) can update interview_management.
        
        **Email Notification:**
        - An email notification will be sent to the candidate when interview is updated
        """,
        request_body=InterviewUpdateSerializer,
        responses={
            200: openapi.Response(
                description="Interview updated successfully",
                schema=InterviewDetailSerializer
            ),
            400: openapi.Response(description="Validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You can only update interviews for your own job postings"),
            404: openapi.Response(description="Interview not found")
        },
        security=[{'Bearer': []}],
        tags=['interview_management']
    )
    @transaction.atomic
    def update(self, request, *args, **kwargs):
        """Update interview details (employer only)."""
        interview = self.get_object()
        
        serializer = InterviewUpdateSerializer(
            interview,
            data=request.data,
            context={'request': request},
            partial=False
        )
        serializer.is_valid(raise_exception=True)
        updated_interview = serializer.save()
        
        # Send email notification after successful update
        try:
            send_interview_updated_email(updated_interview)
        except Exception as e:
            # Log error but don't fail the request
            print(f"Error sending interview updated email: {str(e)}")
        
        # Return updated interview details
        detail_serializer = InterviewDetailSerializer(
            updated_interview,
            context={'request': request}
        )
        return Response(detail_serializer.data, status=status.HTTP_200_OK)
    
    @swagger_auto_schema(
        operation_summary="Partially update interview details",
        operation_description="""
        Partially update an existing interview (PATCH).
        
        **Authorization:** Only the job owner (employer) can update interview_management.
        """,
        request_body=InterviewUpdateSerializer,
        responses={
            200: openapi.Response(
                description="Interview updated successfully",
                schema=InterviewDetailSerializer
            ),
            400: openapi.Response(description="Validation errors"),
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You can only update interviews for your own job postings"),
            404: openapi.Response(description="Interview not found")
        },
        security=[{'Bearer': []}],
        tags=['interview_management']
    )
    @transaction.atomic
    def partial_update(self, request, *args, **kwargs):
        """Partially update interview details (employer only)."""
        interview = self.get_object()
        
        serializer = InterviewUpdateSerializer(
            interview,
            data=request.data,
            context={'request': request},
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        updated_interview = serializer.save()
        
        # Send email notification after successful update
        try:
            send_interview_updated_email(updated_interview)
        except Exception as e:
            # Log error but don't fail the request
            print(f"Error sending interview updated email: {str(e)}")
        
        # Return updated interview details
        detail_serializer = InterviewDetailSerializer(
            updated_interview,
            context={'request': request}
        )
        return Response(detail_serializer.data, status=status.HTTP_200_OK)
    
    @swagger_auto_schema(
        operation_summary="List interviews",
        operation_description="""
        List interviews based on user role:
        - Candidates: see their own interviews
        - Employers: see interviews for their jobs
        - Admins: see all interviews
        """,
        responses={
            200: InterviewListSerializer(many=True),
            401: openapi.Response(description="Authentication required")
        },
        tags=['interview_management']
    )
    def list(self, request, *args, **kwargs):
        """List interviews based on user role."""
        return super().list(request, *args, **kwargs)
    
    @swagger_auto_schema(
        operation_summary="Retrieve interview details",
        operation_description="""
        Get detailed information about a specific interview.
        
        **Authorization:**
        - Candidates can view interviews for their own applications
        - Employers can view interviews for their jobs
        - Admins can view all interviews
        """,
        responses={
            200: InterviewDetailSerializer,
            401: openapi.Response(description="Authentication required"),
            403: openapi.Response(description="You do not have permission to view this interview"),
            404: openapi.Response(description="Interview not found")
        },
        tags=['interview_management']
    )
    def retrieve(self, request, *args, **kwargs):
        """Retrieve interview details."""
        interview = self.get_object()
        
        # Check if user has permission to view this interview
        permission = CanViewInterview()
        if not permission.has_object_permission(request, self, interview):
            raise PermissionDenied("You do not have permission to view this interview.")
        
        return super().retrieve(request, *args, **kwargs)



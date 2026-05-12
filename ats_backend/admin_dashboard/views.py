"""
Admin views for system administration.
"""
from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from rest_framework.throttling import UserRateThrottle
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from django.db.models import Count, Q, F
from django.utils import timezone
from datetime import timedelta
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django.core.cache import cache

from user_auth.models import User, UserRole
from user_auth.permissions import IsAdmin
from job_listings.models import Job
from job_applications.models import Application, ApplicationStatus
from interview_management.models import Interview
from .models import AuditLog
from .serializers import (
    UserListSerializer,
    UserStatusUpdateSerializer,
    JobListSerializer,
    JobStatusUpdateSerializer,
    ApplicationListSerializer,
    MetricsSerializer,
    AnalyticsJobsSerializer,
    AnalyticsApplicationsSerializer,
    AuditLogSerializer,
)


def get_client_ip(request):
    """Get client IP address from request."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class AdminRateThrottle(UserRateThrottle):
    """Rate limiting for admin endpoints - 100 requests per minute."""
    rate = '100/min'


@swagger_auto_schema(
    method='get',
    operation_summary="Get admin dashboard metrics",
    operation_description="""
    Get key performance indicators (KPIs) for the admin dashboard.
    
    Returns:
    - Total users (employers + candidates)
    - Total employers
    - Total candidates
    - Active jobs count
    - Total applications
    - Interviews scheduled today
    - Applications by status breakdown
    - Recent activity summary
    """,
    responses={
        200: openapi.Response(description="Metrics retrieved successfully", schema=MetricsSerializer),
        403: openapi.Response(description="Admin access required")
    },
    security=[{'Bearer': []}],
    tags=['Admin']
)
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def admin_metrics_view(request):
    """Get admin dashboard metrics/KPIs."""
    # Get basic counts
    total_users = User.objects.count()
    total_employers = User.objects.filter(role=UserRole.EMPLOYER).count()
    total_candidates = User.objects.filter(role=UserRole.CANDIDATE).count()
    active_jobs = Job.objects.filter(is_active=True).count()
    total_jobs = Job.objects.count()
    total_applications = Application.objects.count()
    
    # Interviews scheduled today
    today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    interviews_scheduled_today = Interview.objects.filter(
        interview_date__gte=today_start,
        interview_date__lt=today_end
    ).count()
    
    # Applications by status
    applications_by_status = {}
    for status_choice in ApplicationStatus.choices:
        status_code = status_choice[0]
        count = Application.objects.filter(status=status_code).count()
        applications_by_status[status_code] = count
    
    # Recent activity (last 10 audit logs)
    recent_activity = AuditLog.objects.select_related('user')[:10].values(
        'action', 'entity_type', 'created_at', 'user__email'
    )
    
    metrics = {
        'total_users': total_users,
        'total_employers': total_employers,
        'total_candidates': total_candidates,
        'active_jobs': active_jobs,
        'total_jobs': total_jobs,
        'total_applications': total_applications,
        'interviews_scheduled_today': interviews_scheduled_today,
        'applications_by_status': applications_by_status,
        'recent_activity': list(recent_activity),
    }
    
    serializer = MetricsSerializer(metrics)
    return Response(serializer.data, status=status.HTTP_200_OK)


class UserListView(generics.ListAPIView):
    """List all users with filtering and pagination."""
    queryset = User.objects.all().order_by('-created_at')
    serializer_class = UserListSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = StandardResultsSetPagination
    throttle_classes = [AdminRateThrottle]
    
    @swagger_auto_schema(
        operation_summary="List all users",
        operation_description="""
        Get a paginated list of all users in the system.
        
        Query parameters:
        - `role`: Filter by role (EMPLOYER, CANDIDATE, ADMIN)
        - `is_active`: Filter by active status (true/false)
        - `page`: Page number
        - `page_size`: Items per page (max 100)
        """,
        manual_parameters=[
            openapi.Parameter('role', openapi.IN_QUERY, description="Filter by role", type=openapi.TYPE_STRING, enum=['EMPLOYER', 'CANDIDATE', 'ADMIN']),
            openapi.Parameter('is_active', openapi.IN_QUERY, description="Filter by active status", type=openapi.TYPE_BOOLEAN),
        ],
        responses={200: UserListSerializer(many=True)},
        security=[{'Bearer': []}],
        tags=['Admin']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)
    
    def get_queryset(self):
        queryset = super().get_queryset()
        role = self.request.query_params.get('role')
        is_active = self.request.query_params.get('is_active')
        
        if role:
            queryset = queryset.filter(role=role)
        if is_active is not None:
            is_active_bool = is_active.lower() == 'true'
            queryset = queryset.filter(is_active=is_active_bool)
        
        return queryset


@swagger_auto_schema(
    method='patch',
    operation_summary="Update user status",
    operation_description="""
    Activate or deactivate a user account.
    
    This action is logged in the audit log.
    """,
    request_body=UserStatusUpdateSerializer,
    responses={
        200: openapi.Response(description="User status updated successfully"),
        400: openapi.Response(description="Validation error"),
        404: openapi.Response(description="User not found"),
        403: openapi.Response(description="Admin access required")
    },
    security=[{'Bearer': []}],
    tags=['Admin']
)
@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdmin])
def update_user_status_view(request, user_id):
    """Update user active status."""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response(
            {'error': 'User not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    serializer = UserStatusUpdateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Prevent admin from deactivating themselves
    new_status = serializer.validated_data.get('is_active', True)
    if str(user.id) == str(request.user.id) and not new_status:
        return Response(
            {'error': 'You cannot deactivate your own account. Please ask another administrator to do this.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    old_status = user.is_active
    user.is_active = new_status
    user.save(update_fields=['is_active'])
    
    # Log action
    AuditLog.log_action(
        user=request.user,
        action='USER_STATUS_UPDATED',
        entity_type='User',
        entity_id=user.id,
        description=f"User {user.email} status changed from {old_status} to {user.is_active}",
        ip_address=get_client_ip(request),
        metadata={'old_status': old_status, 'new_status': user.is_active}
    )
    
    return Response({
        'message': f'User status updated successfully',
        'user': UserListSerializer(user).data
    }, status=status.HTTP_200_OK)


class JobListView(generics.ListAPIView):
    """List all jobs with filtering and pagination."""
    queryset = Job.objects.select_related('employer').annotate(
        application_count=Count('job_applications')
    ).order_by('-created_at')
    serializer_class = JobListSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = StandardResultsSetPagination
    throttle_classes = [AdminRateThrottle]
    
    @swagger_auto_schema(
        operation_summary="List all jobs",
        operation_description="""
        Get a paginated list of all jobs in the system.
        
        Query parameters:
        - `is_active`: Filter by active status (true/false)
        - `page`: Page number
        - `page_size`: Items per page (max 100)
        """,
        manual_parameters=[
            openapi.Parameter('is_active', openapi.IN_QUERY, description="Filter by active status", type=openapi.TYPE_BOOLEAN),
        ],
        responses={200: JobListSerializer(many=True)},
        security=[{'Bearer': []}],
        tags=['Admin']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)
    
    def get_queryset(self):
        queryset = super().get_queryset()
        is_active = self.request.query_params.get('is_active')
        
        if is_active is not None:
            is_active_bool = is_active.lower() == 'true'
            queryset = queryset.filter(is_active=is_active_bool)
        
        return queryset


@swagger_auto_schema(
    method='patch',
    operation_summary="Update job status",
    operation_description="""
    Approve/reject or activate/deactivate a job posting.
    
    This action is logged in the audit log.
    """,
    request_body=JobStatusUpdateSerializer,
    responses={
        200: openapi.Response(description="Job status updated successfully"),
        400: openapi.Response(description="Validation error"),
        404: openapi.Response(description="Job not found"),
        403: openapi.Response(description="Admin access required")
    },
    security=[{'Bearer': []}],
    tags=['Admin']
)
@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdmin])
def update_job_status_view(request, job_id):
    """Update job active status."""
    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        return Response(
            {'error': 'Job not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    serializer = JobStatusUpdateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    
    old_status = job.is_active
    job.is_active = serializer.validated_data['is_active']
    job.save(update_fields=['is_active'])
    
    # Log action
    AuditLog.log_action(
        user=request.user,
        action='JOB_STATUS_UPDATED',
        entity_type='Job',
        entity_id=job.id,
        description=f"Job '{job.title}' status changed from {old_status} to {job.is_active}",
        ip_address=get_client_ip(request),
        metadata={'old_status': old_status, 'new_status': job.is_active, 'job_title': job.title}
    )
    
    return Response({
        'message': 'Job status updated successfully',
        'job': JobListSerializer(job).data
    }, status=status.HTTP_200_OK)


class ApplicationListView(generics.ListAPIView):
    """List all applications with filtering and pagination."""
    queryset = Application.objects.select_related('job', 'candidate').order_by('-application_date')
    serializer_class = ApplicationListSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = StandardResultsSetPagination
    throttle_classes = [AdminRateThrottle]
    
    @swagger_auto_schema(
        operation_summary="List all applications",
        operation_description="""
        Get a paginated list of all applications in the system.
        
        Query parameters:
        - `status`: Filter by application status
        - `job_id`: Filter by job ID
        - `page`: Page number
        - `page_size`: Items per page (max 100)
        """,
        manual_parameters=[
            openapi.Parameter('status', openapi.IN_QUERY, description="Filter by status", type=openapi.TYPE_STRING),
            openapi.Parameter('job_id', openapi.IN_QUERY, description="Filter by job ID", type=openapi.TYPE_STRING),
        ],
        responses={200: ApplicationListSerializer(many=True)},
        security=[{'Bearer': []}],
        tags=['Admin']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)
    
    def get_queryset(self):
        queryset = super().get_queryset()
        status_filter = self.request.query_params.get('status')
        job_id = self.request.query_params.get('job_id')
        
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if job_id:
            queryset = queryset.filter(job_id=job_id)
        
        return queryset


@swagger_auto_schema(
    method='get',
    operation_summary="Get job analytics",
    operation_description="""
    Get analytics data for job_listings.
    
    Returns:
    - Jobs posted per day (last 30 days)
    - Total jobs count
    - Active vs inactive jobs
    - Jobs by employer breakdown
    """,
    responses={
        200: openapi.Response(description="Analytics retrieved successfully", schema=AnalyticsJobsSerializer),
        403: openapi.Response(description="Admin access required")
    },
    security=[{'Bearer': []}],
    tags=['Admin']
)
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def analytics_jobs_view(request):
    """Get job analytics."""
    # Jobs posted per day (last 30 days)
    thirty_days_ago = timezone.now() - timedelta(days=30)
    jobs_per_day = (
        Job.objects
        .filter(created_at__gte=thirty_days_ago)
        .extra(select={'day': "DATE(created_at)"})
        .values('day')
        .annotate(count=Count('id'))
        .order_by('day')
    )
    
    # Convert to list format
    jobs_posted_per_day = [
        {'date': item['day'], 'count': item['count']}
        for item in jobs_per_day
    ]
    
    # Total counts
    total_jobs = Job.objects.count()
    active_jobs = Job.objects.filter(is_active=True).count()
    inactive_jobs = Job.objects.filter(is_active=False).count()
    
    # Jobs by employer
    jobs_by_employer = (
        Job.objects
        .values('employer__email', 'employer__name')
        .annotate(count=Count('id'))
        .order_by('-count')[:10]
    )
    
    analytics = {
        'jobs_posted_per_day': jobs_posted_per_day,
        'total_jobs': total_jobs,
        'active_jobs': active_jobs,
        'inactive_jobs': inactive_jobs,
        'jobs_by_employer': list(jobs_by_employer),
    }
    
    serializer = AnalyticsJobsSerializer(analytics)
    return Response(serializer.data, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='get',
    operation_summary="Get application analytics",
    operation_description="""
    Get analytics data for job_applications.
    
    Returns:
    - Applications per day (last 30 days)
    - Applications per job (top jobs)
    - Applications by status breakdown
    - Total applications count
    """,
    responses={
        200: openapi.Response(description="Analytics retrieved successfully", schema=AnalyticsApplicationsSerializer),
        403: openapi.Response(description="Admin access required")
    },
    security=[{'Bearer': []}],
    tags=['Admin']
)
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def analytics_applications_view(request):
    """Get application analytics."""
    # Applications per day (last 30 days)
    thirty_days_ago = timezone.now() - timedelta(days=30)
    applications_per_day = (
        Application.objects
        .filter(application_date__gte=thirty_days_ago)
        .extra(select={'day': "DATE(application_date)"})
        .values('day')
        .annotate(count=Count('id'))
        .order_by('day')
    )
    
    # Convert to list format
    applications_per_day_list = [
        {'date': item['day'], 'count': item['count']}
        for item in applications_per_day
    ]
    
    # Applications per job (top 10)
    applications_per_job = (
        Application.objects
        .values('job__id', 'job__title')
        .annotate(count=Count('id'))
        .order_by('-count')[:10]
    )
    
    # Applications by status
    applications_by_status = {}
    for status_choice in ApplicationStatus.choices:
        status_code = status_choice[0]
        count = Application.objects.filter(status=status_code).count()
        applications_by_status[status_code] = count
    
    # Total
    total_applications = Application.objects.count()
    
    analytics = {
        'applications_per_day': applications_per_day_list,
        'applications_per_job': list(applications_per_job),
        'applications_by_status': applications_by_status,
        'total_applications': total_applications,
    }
    
    serializer = AnalyticsApplicationsSerializer(analytics)
    return Response(serializer.data, status=status.HTTP_200_OK)


class AuditLogListView(generics.ListAPIView):
    """List audit logs with filtering and pagination."""
    queryset = AuditLog.objects.select_related('user').order_by('-created_at')
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = StandardResultsSetPagination
    throttle_classes = [AdminRateThrottle]
    
    @swagger_auto_schema(
        operation_summary="List audit logs",
        operation_description="""
        Get a paginated list of audit logs.
        
        Query parameters:
        - `action`: Filter by action type
        - `entity_type`: Filter by entity type
        - `user_id`: Filter by user ID
        - `page`: Page number
        - `page_size`: Items per page (max 100)
        """,
        manual_parameters=[
            openapi.Parameter('action', openapi.IN_QUERY, description="Filter by action", type=openapi.TYPE_STRING),
            openapi.Parameter('entity_type', openapi.IN_QUERY, description="Filter by entity type", type=openapi.TYPE_STRING),
            openapi.Parameter('user_id', openapi.IN_QUERY, description="Filter by user ID", type=openapi.TYPE_STRING),
        ],
        responses={200: AuditLogSerializer(many=True)},
        security=[{'Bearer': []}],
        tags=['Admin']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)
    
    def get_queryset(self):
        queryset = super().get_queryset()
        action = self.request.query_params.get('action')
        entity_type = self.request.query_params.get('entity_type')
        user_id = self.request.query_params.get('user_id')
        
        if action:
            queryset = queryset.filter(action__icontains=action)
        if entity_type:
            queryset = queryset.filter(entity_type=entity_type)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        
        return queryset



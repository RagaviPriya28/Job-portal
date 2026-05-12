"""
URL configuration for admin endpoints.
"""
from django.urls import path
from . import views

app_name = 'admin_dashboard'

urlpatterns = [
    # Dashboard metrics
    path('admin_dashboard/metrics', views.admin_metrics_view, name='admin-metrics'),
    
    # User management
    path('admin_dashboard/users', views.UserListView.as_view(), name='admin-users-list'),
    path('admin_dashboard/users/<uuid:user_id>/status', views.update_user_status_view, name='admin-users-status'),
    
    # Job moderation
    path('admin_dashboard/jobs', views.JobListView.as_view(), name='admin-jobs-list'),
    path('admin_dashboard/job_listings/<uuid:job_id>/status', views.update_job_status_view, name='admin-jobs-status'),
    
    # Application monitoring
    path('admin_dashboard/applications', views.ApplicationListView.as_view(), name='admin-applications-list'),
    
    # Analytics
    path('admin_dashboard/analytics/jobs', views.analytics_jobs_view, name='admin-analytics-jobs'),
    path('admin_dashboard/analytics/applications', views.analytics_applications_view, name='admin-analytics-applications'),
    
    # Audit logs
    path('admin_dashboard/logs', views.AuditLogListView.as_view(), name='admin-logs-list'),
]



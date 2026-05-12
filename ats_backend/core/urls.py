"""
URL configuration for job_portal project.
"""
from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from .health import health_check

# Swagger/OpenAPI Schema View
schema_view = get_schema_view(
    openapi.Info(
        title="Job Portal ATS API",
        default_version='v1',
        description="""
        API documentation for the Job Portal with Applicant Tracking System (ATS).
        
        ## Authentication
        This API uses JWT (JSON Web Tokens) for authentication. 
        
        ### Getting Started:
        1. Register a new user at `/api/user_auth/register/`
        2. Login at `/api/user_auth/login/` to get your access and refresh tokens
        3. Use the access token in the Authorization header: `Bearer {access_token}`
        4. Access protected endpoints with the token
        
        ### Token Management:
        - Access tokens expire after 1 hour
        - Refresh tokens expire after 7 days
        - Use `/api/user_auth/logout/` to blacklist your refresh token
        - Use the refresh token to get a new access token when it expires
        
        ## User Roles:
        - **EMPLOYER**: Companies posting jobs
        - **CANDIDATE**: Job seekers
        - **ADMIN**: System administrators
        """,
        terms_of_service="https://www.google.com/policies/terms/",
        contact=openapi.Contact(email="contact@jobportal.local"),
        license=openapi.License(name="BSD License"),
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health-check'),
    path('api/user_auth/', include('user_auth.urls')),
    path('api/', include('job_listings.urls')),
    path('api/', include('job_applications.urls')),
    path('api/', include('interview_management.urls')),
    path('api/', include('admin_dashboard.urls')),
    
    # Swagger/OpenAPI documentation URLs
    re_path(r'^swagger(?P<format>\.json|\.yaml)$', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    re_path(r'^swagger/$', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    re_path(r'^redoc/$', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
    re_path(r'^api/docs/$', schema_view.with_ui('swagger', cache_timeout=0), name='api-docs'),  # Alternative endpoint
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)



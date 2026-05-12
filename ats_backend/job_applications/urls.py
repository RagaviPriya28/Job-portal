"""
URL routing for application and ATS endpoints.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ApplicationViewSet

app_name = 'job_applications'

# Create router and register viewsets
router = DefaultRouter()
router.register(r'job_applications', ApplicationViewSet, basename='application')

urlpatterns = [
    path('', include(router.urls)),
]



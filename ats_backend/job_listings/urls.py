"""
URL routing for job posting and management endpoints.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import JobViewSet

app_name = 'job_listings'

# Create router and register viewsets
router = DefaultRouter()
router.register(r'job_listings', JobViewSet, basename='job')

urlpatterns = [
    path('', include(router.urls)),
]



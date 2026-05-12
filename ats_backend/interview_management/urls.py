"""
URL routing for interview scheduling endpoints.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import InterviewViewSet

app_name = 'interview_management'

# Create router and register viewsets
router = DefaultRouter()
router.register(r'interview_management', InterviewViewSet, basename='interview')

urlpatterns = [
    path('', include(router.urls)),
]



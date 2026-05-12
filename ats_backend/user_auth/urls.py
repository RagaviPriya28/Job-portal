"""
URL routing for authentication endpoints.
"""
from django.urls import path
from .views import (
    RegisterView,
    login_view,
    logout_view,
    me_view,
    password_reset_request_view,
    password_reset_confirm_view
)

app_name = 'user_auth'

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('me/', me_view, name='me'),
    path('password-reset/', password_reset_request_view, name='password-reset-request'),
    path('password-reset/confirm/', password_reset_confirm_view, name='password-reset-confirm'),
]



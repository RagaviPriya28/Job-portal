"""
Django admin configuration for admin_dashboard.
"""
from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    """Admin interface for audit logs."""
    list_display = ['id', 'user', 'action', 'entity_type', 'created_at', 'ip_address']
    list_filter = ['action', 'entity_type', 'created_at']
    search_fields = ['action', 'entity_type', 'description', 'user__email']
    readonly_fields = ['id', 'created_at']
    date_hierarchy = 'created_at'
    ordering = ['-created_at']



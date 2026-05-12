"""
Audit log model for tracking system actions.
"""
import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class AuditLog(models.Model):
    """
    Audit log for tracking all important system actions.
    Records user actions, entity changes, and security events.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs',
        help_text="User who performed the action (null for system actions)"
    )
    action = models.CharField(
        max_length=100,
        help_text="Action performed (e.g., 'JOB_CREATED', 'STATUS_UPDATED')"
    )
    entity_type = models.CharField(
        max_length=50,
        help_text="Type of entity affected (e.g., 'Job', 'Application', 'User')"
    )
    entity_id = models.UUIDField(
        null=True,
        blank=True,
        help_text="ID of the affected entity"
    )
    description = models.TextField(
        blank=True,
        help_text="Detailed description of the action"
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        help_text="IP address of the user who performed the action"
    )
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="Additional metadata about the action"
    )
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'audit_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['entity_type', 'entity_id']),
            models.Index(fields=['action', 'created_at']),
            models.Index(fields=['created_at']),
        ]
        verbose_name = 'Audit Log'
        verbose_name_plural = 'Audit Logs'
    
    def __str__(self):
        user_email = self.user.email if self.user else 'System'
        return f"{user_email} - {self.action} - {self.entity_type} ({self.created_at})"
    
    @classmethod
    def log_action(cls, user, action, entity_type, entity_id=None, description='', ip_address=None, metadata=None):
        """
        Helper method to create an audit log entry.
        
        Args:
            user: User who performed the action (can be None for system actions)
            action: Action name (e.g., 'JOB_CREATED')
            entity_type: Type of entity (e.g., 'Job')
            entity_id: ID of the entity (optional)
            description: Detailed description (optional)
            ip_address: IP address of the user (optional)
            metadata: Additional metadata dict (optional)
        """
        return cls.objects.create(
            user=user,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            description=description,
            ip_address=ip_address,
            metadata=metadata or {}
        )



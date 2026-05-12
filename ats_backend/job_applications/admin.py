"""
Admin configuration for the Application model.
"""
from django.contrib import admin
from .models import Application


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    """Admin interface for Application model."""
    list_display = ['full_name', 'email', 'job', 'status', 'application_date']
    list_filter = ['status', 'application_date', 'updated_at']
    search_fields = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'candidate__email',
        'candidate__name',
        'job__title',
        'job__employer__email'
    ]
    readonly_fields = ['id', 'application_date', 'updated_at']
    ordering = ['-application_date']
    
    fieldsets = (
        ('Application Information', {
            'fields': ('id', 'job', 'candidate', 'status')
        }),
        ('Candidate Details', {
            'fields': (
                'first_name',
                'last_name',
                'email',
                'phone',
                'location',
                'current_salary',
                'expected_salary'
            )
        }),
        ('Resume', {
            'fields': ('resume',)
        }),
        ('Timestamps', {
            'fields': ('application_date', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def full_name(self, obj):
        """Display full name."""
        return f"{obj.first_name} {obj.last_name}"
    full_name.short_description = 'Candidate Name'
    
    def get_queryset(self, request):
        """Optimize queryset with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('job', 'candidate', 'job__employer')
    
    def get_readonly_fields(self, request, obj=None):
        """Make certain fields readonly based on status."""
        readonly = list(self.readonly_fields)
        # Once selected or rejected, status should be readonly
        if obj and obj.status in ['SELECTED', 'REJECTED']:
            readonly.append('status')
        return readonly



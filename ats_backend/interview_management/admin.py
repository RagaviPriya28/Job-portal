"""
Admin configuration for the Interview model.
"""
from django.contrib import admin
from .models import Interview


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    """Admin interface for Interview model."""
    list_display = [
        'candidate_name',
        'job_title',
        'interview_date',
        'mode',
        'created_at'
    ]
    list_filter = ['mode', 'interview_date', 'created_at']
    search_fields = [
        'application__candidate__email',
        'application__candidate__name',
        'application__job__title',
        'application__job__employer__email'
    ]
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['interview_date']
    
    fieldsets = (
        ('Interview Information', {
            'fields': ('id', 'application', 'interview_date', 'mode', 'meeting_link')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        """Optimize queryset with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related(
            'application',
            'application__job',
            'application__candidate',
            'application__job__employer'
        )
    
    def candidate_name(self, obj):
        """Display candidate name."""
        return obj.application.candidate.name
    candidate_name.short_description = 'Candidate'
    
    def job_title(self, obj):
        """Display job title."""
        return obj.application.job.title
    job_title.short_description = 'Job'



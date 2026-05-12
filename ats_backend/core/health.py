"""
Health check endpoint for monitoring and load balancers.
"""
from django.http import JsonResponse
from django.db import connection
from django.conf import settings


def health_check(request):
    """
    Health check endpoint that verifies:
    - Application is running
    - Database connection is working
    """
    try:
        # Check database connection
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            db_status = "healthy"
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    status_code = 200 if db_status == "healthy" else 503
    
    response_data = {
        "status": "healthy" if db_status == "healthy" else "unhealthy",
        "database": db_status,
        "debug": settings.DEBUG,
    }
    
    return JsonResponse(response_data, status=status_code)



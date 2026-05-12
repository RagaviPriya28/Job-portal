"""
Authentication views for user registration, login, logout, and profile management.
"""
from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import authenticate
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from .models import User
from .serializers import (
    UserRegistrationSerializer,
    UserSerializer,
    UserLoginSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer
)
from .utils import send_password_reset_email, generate_password_reset_token
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth.password_validation import validate_password


class RegisterView(generics.CreateAPIView):
    """
    Register a new user account.
    
    Creates a new user with the provided information and returns JWT tokens.
    """
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer
    
    @swagger_auto_schema(
        operation_summary="Register a new user",
        operation_description="""
        Register a new user account in the system.
        
        **Roles available:**
        - `CANDIDATE`: For job seekers
        - `EMPLOYER`: For companies posting jobs
        - `ADMIN`: For system administrators
        
        **Password requirements:**
        - Minimum 8 characters
        - Must pass Django's password validators
        
        Upon successful registration, you will receive:
        - User profile information
        - Access token (valid for 1 hour)
        - Refresh token (valid for 7 days)
        """,
        request_body=UserRegistrationSerializer,
        responses={
            201: openapi.Response(
                description="User successfully registered",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'message': openapi.Schema(type=openapi.TYPE_STRING),
                        'user': openapi.Schema(type=openapi.TYPE_OBJECT),
                        'tokens': openapi.Schema(
                            type=openapi.TYPE_OBJECT,
                            properties={
                                'access': openapi.Schema(type=openapi.TYPE_STRING),
                                'refresh': openapi.Schema(type=openapi.TYPE_STRING),
                            }
                        ),
                    }
                )
            ),
            400: openapi.Response(description="Validation errors")
        },
        tags=['Authentication']
    )
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate JWT tokens for the newly registered user
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'message': 'User registered successfully',
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


@swagger_auto_schema(
    method='post',
    operation_summary="Login user",
    operation_description="""
    Authenticate a user with email and password.
    
    Returns JWT access and refresh tokens upon successful authentication.
    Use the access token in the Authorization header for protected endpoints.
    """,
    request_body=UserLoginSerializer,
    responses={
        200: openapi.Response(
            description="Login successful",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'message': openapi.Schema(type=openapi.TYPE_STRING),
                    'user': openapi.Schema(type=openapi.TYPE_OBJECT),
                    'tokens': openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'access': openapi.Schema(type=openapi.TYPE_STRING),
                            'refresh': openapi.Schema(type=openapi.TYPE_STRING),
                        }
                    ),
                }
            )
        ),
        400: openapi.Response(description="Validation errors"),
        401: openapi.Response(description="Invalid credentials or inactive account")
    },
    tags=['Authentication']
)
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """
    Authenticate user and return JWT tokens.
    """
    serializer = UserLoginSerializer(data=request.data)
    
    if not serializer.is_valid():
        return Response(
            {'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    email = serializer.validated_data['email']
    password = serializer.validated_data['password']
    
    # Authenticate user
    user = authenticate(request, username=email, password=password)
    
    if user is None:
        return Response(
            {'error': 'Invalid email or password'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    if not user.is_active:
        return Response(
            {'error': 'User account is inactive'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    # Generate JWT tokens
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'message': 'Login successful',
        'user': UserSerializer(user).data,
        'tokens': {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }
    }, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='post',
    operation_summary="Logout user",
    operation_description="""
    Logout the authenticated user by blacklisting the refresh token.
    
    This endpoint requires authentication. Provide the refresh token in the request body.
    After logout, the refresh token cannot be used to obtain new access tokens.
    """,
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        required=['refresh'],
        properties={
            'refresh': openapi.Schema(
                type=openapi.TYPE_STRING,
                description='Refresh token to blacklist'
            ),
        }
    ),
    responses={
        200: openapi.Response(
            description="Logout successful",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'message': openapi.Schema(type=openapi.TYPE_STRING),
                }
            )
        ),
        400: openapi.Response(description="Invalid or missing refresh token"),
        401: openapi.Response(description="Authentication required")
    },
    security=[{'Bearer': []}],
    tags=['Authentication']
)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """
    Logout user by blacklisting the refresh token.
    """
    try:
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response(
                {'error': 'Refresh token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        token = RefreshToken(refresh_token)
        token.blacklist()
        
        return Response(
            {'message': 'Logout successful'},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error': 'Invalid refresh token'},
            status=status.HTTP_400_BAD_REQUEST
        )


@swagger_auto_schema(
    method='get',
    operation_summary="Get current user profile",
    operation_description="""
    Retrieve the authenticated user's profile information.
    
    This endpoint requires authentication. The user information is automatically
    determined from the JWT token in the Authorization header.
    """,
    responses={
        200: openapi.Response(
            description="User profile retrieved successfully",
            schema=UserSerializer
        ),
        401: openapi.Response(description="Authentication required")
    },
    security=[{'Bearer': []}],
    tags=['Authentication']
)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """
    Get authenticated user's profile information.
    """
    serializer = UserSerializer(request.user)
    return Response(serializer.data, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='post',
    operation_summary="Request password reset",
    operation_description="""
    Request a password reset link to be sent to the user's email.
    
    **Note:** For security reasons, this endpoint always returns success
    even if the email doesn't exist in the system.
    
    The user will receive an email with a password reset link containing
    a secure token that expires after 24 hours.
    """,
    request_body=PasswordResetRequestSerializer,
    responses={
        200: openapi.Response(
            description="Password reset email sent (if email exists)",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'message': openapi.Schema(
                        type=openapi.TYPE_STRING,
                        description='Success message'
                    ),
                }
            )
        ),
        400: openapi.Response(description="Validation errors")
    },
    tags=['Authentication']
)
@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_request_view(request):
    """
    Request password reset - sends email with reset link.
    """
    serializer = PasswordResetRequestSerializer(data=request.data)
    
    if not serializer.is_valid():
        return Response(
            {'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    email = serializer.validated_data['email']
    
    try:
        user = User.objects.get(email=email)
        
        # Generate reset token
        token, uidb64 = generate_password_reset_token(user)
        
        # Build reset URL (frontend URL)
        # In production, this should be your frontend URL
        frontend_url = request.META.get('HTTP_ORIGIN', 'http://localhost:3000')
        reset_url = f"{frontend_url}/reset-password?token={token}&uid={uidb64}"
        
        # Send email (handle errors gracefully)
        try:
            send_password_reset_email(user, token, reset_url)
        except Exception as email_error:
            # Log email error but don't fail the request
            # In production, use proper logging instead of print
            error_message = str(email_error)
            print(f"Error sending password reset email: {error_message}")
            
            # Check if it's a configuration issue
            if 'SMTP' in error_message or 'connection' in error_message.lower() or 'timeout' in error_message.lower():
                print("\n" + "="*60)
                print("EMAIL CONFIGURATION TROUBLESHOOTING:")
                print("="*60)
                print("1. Check your .env file has correct email settings:")
                print("   EMAIL_HOST_USER=your-email@gmail.com")
                print("   EMAIL_HOST_PASSWORD=your-app-password")
                print("   EMAIL_HOST=smtp.gmail.com")
                print("   EMAIL_PORT=587")
                print("2. For Gmail, you need to:")
                print("   - Enable 2-factor authentication")
                print("   - Generate an App Password (not your regular password)")
                print("   - Use the App Password in EMAIL_HOST_PASSWORD")
                print("3. Check firewall/antivirus isn't blocking port 587")
                print("4. For development, you can use console backend:")
                print("   EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend")
                print("="*60 + "\n")
            
            # Still return success to prevent email enumeration
        
    except User.DoesNotExist:
        # Don't reveal if email exists or not for security
        pass
    
    # Always return success message for security
    return Response({
        'message': 'If an account exists with this email, a password reset link has been sent.'
    }, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='post',
    operation_summary="Reset password with token",
    operation_description="""
    Reset user password using the token from the password reset email.
    
    **Requirements:**
    - Valid reset token (from email)
    - User ID (uidb64 from email)
    - New password (minimum 8 characters)
    - Password confirmation
    
    **Note:** The reset token expires after 24 hours or after use.
    """,
    request_body=PasswordResetConfirmSerializer,
    responses={
        200: openapi.Response(
            description="Password reset successful",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'message': openapi.Schema(type=openapi.TYPE_STRING),
                }
            )
        ),
        400: openapi.Response(description="Validation errors or invalid token"),
        404: openapi.Response(description="User not found")
    },
    tags=['Authentication']
)
@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_confirm_view(request):
    """
    Confirm password reset with token.
    """
    serializer = PasswordResetConfirmSerializer(data=request.data)
    
    if not serializer.is_valid():
        return Response(
            {'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    token = serializer.validated_data['token']
    uidb64 = serializer.validated_data['uidb64']
    new_password = serializer.validated_data['new_password']
    
    try:
        # Decode user ID
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response(
            {'error': 'Invalid reset link. Please request a new password reset.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Verify token
    if not default_token_generator.check_token(user, token):
        return Response(
            {'error': 'Invalid or expired reset token. Please request a new password reset.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Set new password
    user.set_password(new_password)
    user.save()
    
    return Response({
        'message': 'Password has been reset successfully. You can now login with your new password.'
    }, status=status.HTTP_200_OK)



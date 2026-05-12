# ATS Platform - Backend

A powerful, modular Applicant Tracking System (ATS) backend built with Django and Django REST Framework. This system handles user authentication, job management, application workflows, and administrative monitoring.

## 🚀 Features

- **Role-Based Access Control (RBAC)**: Support for Candidates, Employers, and Administrators.
- **Secure Authentication**: JWT-based authentication using `djangorestframework-simplejwt`.
- **Job Management**: Complete CRUD operations for job postings with status tracking.
- **Application Workflow**: Tracking of candidate applications through various stages (Shortlisted, Interview, Selected, Rejected).
- **Interview Scheduling**: Full scheduling system for interview management.
- **Admin Dashboard**: System-wide metrics, audit logs, and user/job moderation.
- **Email Notifications**: Automated email updates via SMTP (Gmail/Brevo) for status changes and interview schedules.
- **API Documentation**: Integrated Swagger/OpenAPI documentation via `drf-yasg`.

## 🛠️ Technology Stack

- **Framework**: Django 4.2+
- **API**: Django REST Framework
- **Database**: SQLite (Default) / Support for MySQL & PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Production Hosting**: Configured for Render (`baashyaam-job-ats.onrender.com`)
- **Static Files**: WhiteNoise for efficient static file serving.

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.9+
- Virtualenv installed (`pip install virtualenv`)

### Installation Steps

1. **Navigate to the project directory**
   ```bash
   cd ats_backend/ats_backend
   ```

2. **Create and Activate a virtual environment**
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure Environment Variables**
   Create a `.env` file in the `ats_backend/ats_backend/` directory using the following template:
   ```env
   # Security
   SECRET_KEY=django-insecure-your-secret-key
   DEBUG=True
   ALLOWED_HOSTS=localhost,127.0.0.1

   # Email Configuration (SMTP)
   EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USE_TLS=True
   EMAIL_HOST_USER=your-email@gmail.com
   EMAIL_HOST_PASSWORD=your-app-password
   DEFAULT_FROM_EMAIL=your-email@gmail.com

   # CORS Settings
   CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
   ```

5. **Run Migrations**
   ```bash
   python manage.py migrate
   ```

6. **Create Admin User**
   ```bash
   python manage.py createsuperuser
   ```

7. **Start the Server**
   ```bash
   python manage.py runserver
   ```

## 📖 API Documentation

The backend includes built-in interactive documentation:
- **Swagger UI**: `http://localhost:8000/swagger/`
- **ReDoc**: `http://localhost:8000/redoc/`

## 📁 Project Structure

- `core/`: Project settings and main URL configuration.
- `user_auth/`: User models, JWT auth, and profile logic.
- `job_listings/`: Job posting management.
- `job_applications/`: Application tracking and status workflows.
- `interview_management/`: Interview scheduling and email triggers.
- `admin_dashboard/`: Global metrics and system audit logs.

## 🔒 Security

- **JWT Tokens**: Access tokens expire in 60 minutes; Refresh tokens last for 7 days.
- **CORS**: Restricted to authorized frontend domains in production.
- **SSL**: Configured for secure SSL redirection on production environments.

---
Built with ❤️ for the ATS Recruitment Platform

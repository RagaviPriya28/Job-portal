# ATS Platform - Frontend

A modern, high-performance Applicant Tracking System (ATS) built with React and Vite. This frontend provides a seamless experience for candidates to apply for jobs and for employers to manage their recruitment pipeline.

## ✨ Features

- **Candidate Portal**: Browse jobs, track applications, and manage profiles with a premium UI.
- **Employer Dashboard**: Post jobs, review applicants, and schedule interviews.
- **Admin Panel**: System-wide monitoring, user management, and audit logs.
- **Responsive Design**: Fully optimized for desktop, tablet, and mobile viewing.
- **Real-time Feedback**: Instant notifications using `react-hot-toast`.
- **Modern UI/UX**: Built with Vanilla CSS, Lucide icons, and sleek animations using `framer-motion`.
- **Secure Data Handling**: Integrated with JWT-protected backend APIs.

## 🛠️ Technology Stack

- **Framework**: React 19 (Vite)
- **Routing**: React Router 7
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Styling**: Vanilla CSS (Modern Design System)
- **API Client**: Axios
- **Charts**: Recharts (for analytics)

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation Steps

1. **Navigate to the project directory**
   ```bash
   cd ats_frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory (`ats_frontend/`):
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   ```

4. **Start the Development Server**
   ```bash
   npm run dev
   ```

5. **Build for Production**
   ```bash
   npm run build
   ```

## 📁 Project Structure

- `src/components/`: Reusable UI components (Buttons, Cards, Modals, etc.).
- `src/pages/`: Page components grouped by role (Candidate, Employer, Admin).
- `src/layouts/`: Main application layouts and navigation bars.
- `src/services/`: API service layers for communicating with the backend.
- `src/context/`: Authentication and global state management.
- `src/styles/`: Global CSS variables and design tokens.

## 🎨 Design System

The project uses a custom design system based on modern aesthetics:
- **Primary Color**: Indigo (#6366f1)
- **Glassmorphism**: Subtle blurs and semi-transparent backgrounds for a premium feel.
- **Typography**: Optimized for readability across all devices.

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---
Built with ❤️ for the ATS Recruitment Platform

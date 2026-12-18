# CarePulse – Healthcare & Health Monitoring System

A full-stack MERN application designed to simplify healthcare management through patient information management, health record tracking, user administration, and role-based access control.

## 🌐 Live Application

| Component | URL |
|---|---|
| Frontend | https://health-monitoring-system-rho.vercel.app |
| Backend API | https://health-monitoring-system-1-dds8.onrender.com |
| GitHub Repository | https://github.com/Meenu1012/Health-Monitoring-System |

## 📌 Project Overview

CarePulse is a healthcare management application developed using the MERN stack. It provides a centralized platform for managing patient details, monitoring health information, maintaining electronic health records, and managing healthcare users.

The application includes authentication, role-based permissions, patient-user account linking, and an administrator interface for managing registered users.

## ✨ Key Features

### 1. User Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected application routes.

### 2. Patient Management
- Add and manage patient information.
- View, update, and delete patient records.
- Link patient records with registered user accounts.
- Track the staff member who created a patient record.

### 3. Health Records Management
- Store patient health information.
- Track blood pressure, heart rate, blood sugar, height, weight, and temperature.
- Display patient health history.
- Identify abnormal health readings through alerts.

### 4. Role-Based Access Control (RBAC)
Supports different user roles:
- Admin
- Doctor
- Nurse
- Receptionist
- Patient

Access to protected features is controlled according to user permissions.

### 5. Admin User Management
- View registered users.
- Display user role statistics.
- Manage user roles.
- Refresh user information.
- Display success and error messages.
- Protect administrative operations.

### 6. Additional Healthcare Modules
- Appointment Management
- Electronic Health Records (EHR)
- Clinical Notes
- Billing Management
- Reports
- Health Analytics and Charts

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Authentication | JWT, bcryptjs |
| Routing | React Router |
| Charts | Recharts |
| API Communication | REST APIs |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🔐 Important Backend APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/users/register` | Register a user |
| POST | `/api/users/login` | Authenticate a user |
| GET | `/api/users` | Retrieve registered users (Admin) |
| PATCH | `/api/users/:id/role` | Update a user's role (Admin) |
| GET | `/api/patients` | Retrieve patient records |
| POST | `/api/patients` | Add patient information |

Additional APIs support health records, appointments, EHR, clinical notes, and billing.

## 📁 Project Structure

```text
Health-Monitoring-System/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── App.js
│       └── App.css
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Meenu1012/Health-Monitoring-System.git
cd Health-Monitoring-System
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_private_secret
PORT=5000
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm start
```

The frontend will run locally at:

`http://localhost:3000`

The backend will run locally at:

`http://localhost:5000`

## 🚀 Deployment

- **Frontend:** Deployed using Vercel.
- **Backend:** Deployed using Render.
- **Database:** Hosted on MongoDB Atlas.

## 🔒 Security

- Password hashing using bcryptjs.
- JWT authentication.
- Protected routes and authorization middleware.
- Role-based access restrictions.
- Validation of patient and user operations.
- Sensitive environment variables maintained outside source control.

## 👩‍💻 Developer

**Meenakshi Muthakani**

- GitHub: [Meenu1012](https://github.com/Meenu1012)
- Project: [CarePulse – Health Monitoring System](https://github.com/Meenu1012/Health-Monitoring-System)

## 🎯 Project Objective

To develop a centralized healthcare management application that improves patient information management, supports health monitoring, and provides secure access to healthcare information through role-based user management.
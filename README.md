# Wander India – Full-Stack Tour Booking Platform

Wander India is a full-stack travel discovery and tour booking web application that helps users explore destinations across India, discover tour packages, receive personalized recommendations, and manage their bookings.

## Features

### User Features
- Responsive homepage with destination and tour discovery
- Search and category-based tour filtering
- Detailed tour information and pricing
- Personalized tour recommendations based on budget, interests and destination
- User registration and login
- JWT-based authentication
- Create and view tour bookings
- Cancel pending bookings
- Personal booking history

### Admin Features
- Protected Admin Dashboard with role-based access
- Overview of platform statistics
- View and manage registered users
- View and manage customer bookings
- Update booking statuses
- Add, edit and delete tour packages
- Separate administrator and regular-user permissions

## Technology Stack

**Frontend**
- React 19
- TypeScript
- Vite
- React Router
- Lucide React
- CSS

**Backend**
- Node.js
- Express.js
- REST API
- JSON Web Tokens (JWT)
- bcrypt

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Git and GitHub
- Visual Studio Code
- npm

## Project Structure

```text
wander-india-project/
├── server/
│   ├── createAdmin.js
│   ├── index.js
│   └── seed.js
├── src/
│   ├── AdminDashboard.tsx
│   ├── adminApi.ts
│   ├── App.tsx
│   ├── api.ts
│   ├── data.ts
│   ├── main.tsx
│   └── styles.css
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites
- Node.js 20 or later
- npm
- MongoDB Community Server or MongoDB Atlas

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Saloni-Rani/Wander-India.git
```

2. Navigate into the project:

```bash
cd Wander-India
```

3. Install dependencies:

```bash
npm install
```

4. Create your environment file:

```bash
cp .env.example .env
```

5. Configure the `.env` file:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/wander_india
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_password
```

Use your own private credentials and a strong randomly generated JWT secret. Never commit `.env` to GitHub.

6. Start MongoDB and seed the sample tours:

```bash
node server/seed.js
```

7. Create or update the administrator account:

```bash
node server/createAdmin.js
```

8. Start the application:

```bash
npm run dev
```

9. Open the application:

Frontend: http://localhost:5173

Backend API: http://localhost:5001

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/tours` | Retrieve tours |
| GET | `/api/tours/:id` | Retrieve tour details |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve current user |
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings/my` | Retrieve user bookings |
| PATCH | `/api/bookings/:id/cancel` | Cancel a pending booking |
| POST | `/api/recommendations` | Get personalized tour recommendations |

Protected endpoints require a valid JWT authentication token. Administrator endpoints additionally require administrator privileges.

## Security Features

- Password hashing using bcrypt
- JWT-based authentication
- Role-based authorization for administrator routes
- Protected booking and admin operations
- Environment variables for sensitive configuration
- Git exclusion of private environment files

## Project Limitations

This is an academic portfolio project and not a production-ready travel agency.

- Online payment gateway integration is not implemented.
- Email verification and OTP authentication are not implemented.
- Production deployment and real-time tour availability management are not included.

Additional production security measures and customer-facing policies would be required before handling real customer transactions.

## Author

**Saloni Rani**

B.Tech – Computer Science and Engineering (Cloud Computing)

GitHub: https://github.com/Saloni-Rani

LinkedIn: https://www.linkedin.com/in/saloni-rani/

---

*Built as a full-stack academic portfolio project to demonstrate frontend development, backend API development, database integration, authentication and role-based access control.*
# Wander India – Tour Booking Platform

🌐 **Live Website:** https://wander-india-nine.vercel.app

💻 **GitHub Repository:** https://github.com/Saloni-Rani/Wander-India
      
⚙️ **Backend API:** https://wander-india-api-1.onrender.com

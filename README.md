# White Bus - Bus Booking System

A full-stack bus booking application built with React, Node.js, Express, MySQL, and AWS Lambda.

## Features

### Customer Features
- Search and filter buses by route, date, type, and amenities
- Real-time seat selection with interactive seat map
- Secure booking with guest checkout option
- Coupon code support for discounts
- E-ticket generation with QR code
- Booking management (view, cancel, modify via PNR)

### Admin/Operator Features
- Bus fleet management
- Route and schedule configuration
- Real-time inventory control
- Passenger manifests
- Sales reports and analytics
- Coupon management

## Tech Stack

**Frontend:**
- React with Vite
- React Router for navigation
- Axios for API calls
- Context API for state management
- QR Code generation

**Backend:**
- Node.js with Express
- Sequelize ORM
- MySQL database
- JWT authentication
- Serverless Framework for AWS Lambda deployment

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)
- AWS CLI (for deployment)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
copy .env.example .env
```

4. Update `.env` with your database credentials:
```
DB_HOST=localhost
DB_NAME=black-book-db
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

5. Create database:
```sql
CREATE DATABASE black-book-db;
```

6. Sync database schema:
```bash
npm run db:sync
```

7. Seed sample data:
```bash
npm run db:seed
```

8. Start development server:
```bash
npm run dev
```

Backend will run on http://localhost:3000

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on http://localhost:5173

## Default Credentials

After seeding:
- **Admin:** admin@blackbook.com / *abc123
- **Operator:** redbus@redbus.com / *abc123

## Deployment

### Backend (AWS Lambda)

1. Configure AWS credentials
2. Update `serverless.yml` with your settings
3. Deploy:
```bash
serverless deploy
```

### Frontend (S3)

1. Build production bundle:
```bash
npm run build
```

2. Upload `dist` folder to S3
3. Configure S3 bucket for static website hosting

## API Endpoints

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- POST `/api/auth/register-operator` - Operator registration

### Search
- GET `/api/search` - Search buses with filters
- GET `/api/search/:id` - Get route details

### Bookings
- GET `/api/bookings/seats/:scheduleId` - Get available seats
- POST `/api/bookings` - Create booking
- GET `/api/bookings/pnr/:pnr` - Get booking by PNR
- POST `/api/bookings/validate-coupon` - Validate coupon code

### Tickets
- POST `/api/tickets/:pnr/cancel` - Cancel booking
- POST `/api/tickets/:pnr/modify` - Modify booking

### User
- GET `/api/user/bookings` - Get user bookings
- GET `/api/user/profile` - Get user profile
- PATCH `/api/user/profile` - Update user profile

### Admin (Protected)
- Bus Management: `/api/admin/buses`
- Route Management: `/api/admin/routes`
- Schedule Management: `/api/admin/schedules`
- Booking Management: `/api/admin/bookings`
- Reports: `/api/admin/reports/*`

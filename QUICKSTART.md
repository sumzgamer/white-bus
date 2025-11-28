# 🚀 Quick Start Guide

## Get Started in 5 Minutes!

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Setup Database

Create a MySQL database:
```sql
CREATE DATABASE black-book-db;
```

### 3. Configure Backend

Create `backend/.env`:
```
DB_HOST=localhost
DB_NAME=black-book-db
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=my-secret-key
```

### 4. Initialize Database

```bash
cd backend
npm run db:sync
npm run db:seed
```

### 5. Start Servers

**Backend** (Terminal 1):
```bash
cd backend
npm run dev
```

**Frontend** (Terminal 2):
```bash
cd frontend
npm run dev
```

### 6. Open App

Visit: **http://localhost:5173**

### 7. Login

**Admin:** admin@blackbook.com / *abc123
**Operator:** operator@redbus.com / *abc123

---

## ✨ Test Features

1. **Search Bus:** Mumbai → Pune, Today's date
2. **Apply Coupon:** WELCOME50 or SAVE10
3. **Book Ticket:** Select seats, fill details, pay
4. **View Booking:** Go to "My Bookings"
5. **Cancel:** Try canceling a booking

---

## 📌 Key Features Implemented

✅ User Authentication (JWT)
✅ Bus Search with Filters
✅ Real-time Seat Selection
✅ Coupon/Discount System
✅ Booking Management
✅ E-Ticket with QR Code
✅ Booking Cancellation
✅ Guest Checkout
✅ Admin Dashboard (API ready)
✅ Operator Management
✅ Reports & Analytics (API)

---

## 🎯 What's Working

- **Frontend:** Full React app with routing
- **Backend:** Complete REST API with JWT auth
- **Database:** MySQL with Sequelize ORM
- **Features:** All customer-facing features working
- **Admin:** API endpoints ready, UI placeholder

---

## 📦 Tech Stack

**Frontend:** React + Vite + React Router + Axios
**Backend:** Node.js + Express + Sequelize + JWT
**Database:** MySQL
**Deployment:** AWS Lambda (Serverless) + S3

---

**Need help?** Check SETUP.md for detailed instructions!

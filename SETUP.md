# White Bus - Setup Instructions

## Complete Installation Guide

### Step 1: Install Prerequisites

1. **Install Node.js** (v18 or higher)
   - Download from https://nodejs.org/
   - Verify: `node --version`

2. **Install MySQL** (v8 or higher)
   - Download from https://dev.mysql.com/downloads/
   - Or use XAMPP/WAMP for Windows

### Step 2: Database Setup

1. Start MySQL server

2. Create database:
```sql
CREATE DATABASE black-book-db;
```

3. Note your MySQL credentials (host, user, password)

### Step 3: Backend Setup

1. Open terminal in `backend` folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from .env.example):
```bash
copy .env.example .env
```

4. Edit `.env` file with your credentials:
```
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_NAME=black-book-db
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_PORT=3306
JWT_SECRET=your-secret-key-change-this
```

5. Sync database (creates all tables):
```bash
npm run db:sync
```

6. Seed sample data (creates demo buses, routes, coupons):
```bash
npm run db:seed
```

7. Start backend server:
```bash
npm run dev
```

✅ Backend should now be running on http://localhost:3000

### Step 4: Frontend Setup

1. Open NEW terminal in `frontend` folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start frontend:
```bash
npm run dev
```

✅ Frontend should now be running on http://localhost:5173

### Step 5: Test the Application

1. Open browser: http://localhost:5173

2. Try these demo credentials:
   - **Admin:** admin@blackbook.com / *abc123
   - **Operator:** operator@redbus.com / *abc123

3. Or register a new user

4. Test features:
   - Search: Mumbai to Pune
   - Try coupon codes: WELCOME50 or SAVE10
   - Book a ticket
   - View bookings in "My Bookings"

## Available Demo Routes

After seeding, you'll have these routes:
- Mumbai → Pune (₹500)
- Mumbai → Goa (₹1200) 
- Delhi → Jaipur (₹600)

All routes are available for next 7 days!

## API Testing

Backend API is available at: http://localhost:3000/api

Test endpoints:
- GET http://localhost:3000/health
- POST http://localhost:3000/api/auth/login
- GET http://localhost:3000/api/search?origin=Mumbai&destination=Pune&date=2025-11-06

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running
- Check credentials in `.env`
- Verify database exists: `SHOW DATABASES;`

### Port Already in Use
- Backend: Change PORT in `.env`
- Frontend: Kill process on port 5173

### Module Not Found
- Run `npm install` again
- Delete `node_modules` and run `npm install`

## Production Deployment

### Backend (AWS Lambda):
```bash
cd backend
serverless deploy
```

### Frontend (S3):
```bash
cd frontend
npm run build
# Upload dist/ folder to S3
```

## Project Structure

```
black-book/
├── backend/
│   ├── config/          # Database config
│   ├── models/          # Sequelize models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth, error handling
│   ├── utils/           # Helper functions
│   ├── scripts/         # DB sync & seed
│   ├── lambda.js        # Lambda handler
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Page components
    │   ├── context/     # State management
    │   ├── services/    # API calls
    │   └── App.jsx
    └── package.json
```

## Next Steps

1. Customize bus operators and routes
2. Add your payment gateway integration
3. Implement email notifications
4. Add more admin features
5. Deploy to AWS

## Support

For issues, check:
- Console errors in browser (F12)
- Backend terminal logs
- Database connection

Happy Coding! 🚌

# Smart Complaint Management System (SCMS)

## Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Node.js + Express + Sequelize
- Database: PostgreSQL
- Real-time: Socket.IO
- Auth: Google OAuth (Passport.js)
- Email: Nodemailer

## Setup

### 1. Database
Create a PostgreSQL database:
```sql
CREATE DATABASE scms_db;
```

### 2. Backend
```bash
cd scms/backend
npm install
cp .env.example .env
# Fill in your .env values
npm run dev
```

### 3. Frontend
```bash
cd scms/frontend
npm install
npm run dev
```

### 4. Google OAuth
1. Go to https://console.cloud.google.com
2. Create a new project → Enable Google+ API
3. Create OAuth 2.0 credentials
4. Add `http://localhost:5000/api/auth/google/callback` as authorized redirect URI
5. Copy Client ID and Secret to backend `.env`

### 5. Gmail App Password (Nodemailer)
1. Enable 2FA on your Google account
2. Go to Google Account → Security → App Passwords
3. Generate a password for "Mail"
4. Use it as `EMAIL_PASS` in `.env`

## Making a User Admin
After first login, run in psql:
```sql
UPDATE "Users" SET role = 'admin' WHERE email = 'your@email.com';
```

## Features
- Google OAuth login
- Submit complaints with file attachments
- Real-time status updates via Socket.IO
- Email notifications on status changes
- Admin panel: manage, assign, update complaints
- Analytics dashboard with charts
- In-app notification center

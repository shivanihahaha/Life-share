# 🩸 LifeShare — Blood Donation Platform

LifeShare is a modern, full-stack blood donation platform designed to connect blood donors with seekers through real-time, location-based matching. The application streamlines appointment scheduling, manages emergency SOS blood requests, and displays active donation camps on an interactive map.

🔗 **Live Application URL:** [life-share-three.vercel.app](https://life-share-three.vercel.app)

---

## ✨ Features

- **🔒 Secure Authentication:** JWT-based user authentication (access and refresh tokens) with secure cookie storage.
- **🗺️ Interactive Map Integration:** Interactive map powered by Google Maps API showing local donation centers and active blood donation camps.
- **🚨 Emergency SOS Alerts:** Automated emergency blood requests utilizing Twilio SMS alerts to notify verified contacts or responders.
- **📅 Donation Camps Management:** Interactive camp scheduling with real-time slot tracking and automated transaction-level race-condition prevention for bookings.
- **📧 Automated Email Notifications:** Email confirmations and alerts (OTP password resets, donation updates) sent via nodemailer using a secure SMTP pipeline.
- **📸 Profile Customization:** Custom user profile photo uploads supported by a Cloudinary CDN integration.

---

## 🛠️ Technology Stack

### **Frontend (Client)**
- **Framework:** React with Vite & TypeScript
- **Styling:** TailwindCSS, CSS Variables, and Lucide Icons
- **HTTP Client:** Axios with custom interceptors for token auto-rotation
- **Map Engine:** Google Maps JavaScript SDK

### **Backend (Server)**
- **Runtime:** Node.js with Express & TypeScript
- **Database & ORM:** PostgreSQL hosted on NeonDB, managed via Prisma ORM
- **Authentication:** jsonwebtoken, bcryptjs, cookie-parser
- **Validation:** Zod Schemas
- **Middlewares:** Helmet (Security headers), Express-Rate-Limit, CORS

### **Third-Party Services**
- **Nodemailer (SMTP):** Secure transaction emails via Gmail app passwords
- **Twilio SMS SDK:** Real-time mobile text messaging alerts
- **Cloudinary SDK:** Programmatic image uploads and image optimization

---

## 📂 Project Structure

This repository is structured as a Monorepo:

```text
├── client/                 # Frontend React application (Vite + TypeScript)
│   ├── src/
│   │   ├── components/     # UI Components
│   │   ├── context/        # React Auth Context & Global State
│   │   ├── pages/          # Layout Pages (Camps, Centers, Dashboard, Home)
│   │   └── services/       # API integration services (axios config)
│   └── .env.local.example  # Example environment variables for client
│
├── server/                 # Backend Node.js Express server
│   ├── prisma/             # Prisma Schema and Migrations
│   ├── src/
│   │   ├── controllers/    # API Request Handlers
│   │   ├── middleware/     # Auth checks, validate schema, rate-limiters
│   │   ├── routes/         # Express Router endpoints
│   │   ├── schemas/        # Zod validation schemas
│   │   └── services/       # Email & SMS logic
│   └── .env.example        # Example environment variables for server
│
└── package.json            # Root configuration and run scripts
```

---

## 🚀 Local Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm (package manager)
- PostgreSQL database instance

### 1. Clone the repository
```bash
git clone https://github.com/shivanihahaha/life-share.git
cd life-share
```

### 2. Install all dependencies
You can install dependencies for both the frontend and backend using the monorepo root command:
```bash
npm run install:all
```

### 3. Setup Environment Variables

Create a `.env` file inside the `server/` directory:
```bash
# Server Setup
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:8080

# Database
DATABASE_URL="postgresql://user:password@host/db?sslmode=require"

# JWT Secrets (generate with `crypto.randomBytes(64).toString('hex')`)
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-jwt-refresh-secret"

# Nodemailer
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
EMAIL_FROM=your-email@gmail.com

# Twilio
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_FROM_NUMBER=your-twilio-number
SMS_ALERT_TO=your-phone-number

# Google Maps
GOOGLE_MAPS_API_KEY=your-api-key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Create a `.env.local` file inside the `client/` directory:
```bash
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_MAPS_KEY=your-google-maps-api-key
VITE_GOOGLE_MAPS_ID=your-google-maps-id
```

### 4. Database Setup & Seed
Initialize database schemas and seed initial blood banks and centers:
```bash
cd server
npx prisma db push
npm run prisma:seed
cd ..
```

### 5. Run the Application
Start both the React client and Express server in parallel:
```bash
npm run dev
```
The client will run at `http://localhost:8080` and the API server at `http://localhost:5000`.

---

## 🛡️ Production Security & Performance Best Practices

During development, the following standards were implemented:
1. **Interactive Database Transactions:** Prevented double-booking race conditions in donation camp slots by enclosing spot reservation validation inside Prisma interactive transaction blocks (`$transaction`).
2. **HTML Escaping (XSS Prevention):** Added automatic HTML sanitizers inside email notification structures to secure patient, center, and donor metadata.
3. **Zod Schema validation:** Synchronized frontend forms and backend routes using Zod schema structures for early validation of user input.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

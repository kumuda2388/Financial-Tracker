# Financial Tracker Application

## Overview

Financial Tracker is a full-stack web application built using React (Vite) for the frontend and Node.js with Express and MongoDB Atlas for the backend.

The application allows users to:

- Register and authenticate securely
- Track income, expenses, and investments
- Visualize financial data using charts
- Manage financial records efficiently

The system uses JWT-based authentication and MongoDB Atlas as the cloud database.

---

## Tech Stack

Frontend:
- React (Vite)
- React Router DOM
- Recharts
- Chart.js
- React-Chartjs-2
- Font Awesome

Backend:
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcrypt / bcryptjs
- JSON Web Token (JWT)
- dotenv
- CORS

Database:
- MongoDB Atlas (Cloud Database)

---

## Project Structure

financial-tracker  
│  
├── frontend/   → React (Vite) application  
├── backend/    → Node.js + Express API  
└── README.md  

---

## Frontend Setup (Using Vite)

### Step 1: Create React App with Vite

```bash
npm create vite@latest financial-trackker
```

Choose:
- React
- JavaScript

---

### Step 2: Navigate to Project

```bash
cd financial-trackker
```

---

### Step 3: Install Dependencies

```bash
npm install
```

---

### Step 4: Start Development Server

```bash
npm run dev
```

The frontend will run locally at:

http://localhost:5173

---

## Additional Frontend Dependencies

Install required UI and chart libraries:

```bash
npm install --save font-awesome
npm install --save @fortawesome/fontawesome-free
npm install react-router-dom
npm install recharts chart.js react-chartjs-2
```

---

## Backend Setup

Navigate to backend folder:

```bash
cd backend
```

---

### Step 1: Initialize Backend

```bash
npm init -y
```

---

### Step 2: Install Required Libraries

```bash
npm install express mongoose dotenv bcrypt cors jsonwebtoken mongodb faker bcryptjs
```

These libraries are used for:

- express → Server framework  
- mongoose → MongoDB ODM  
- dotenv → Environment variable management  
- bcrypt / bcryptjs → Password hashing  
- cors → Cross-origin requests  
- jsonwebtoken → Authentication tokens  
- faker → Generate fake data for testing  
- mongodb → MongoDB driver  

---

## Running Fake Data Generator

If you have a script named `generatedata.js`, run:

```bash
node generatedata.js
```

This will populate the database with sample data.

---

## MongoDB Atlas Configuration

Create a `.env` file inside the backend folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Important:
- Never commit your `.env` file.
- Add `.env` to your `.gitignore`.

Example MongoDB connection format:

```
mongodb+srv://<username>:<password>@cluster-name.mongodb.net/database-name
```

---

## Database Structure

Collections used in MongoDB:

- users → Stores user authentication data
- income → Stores income records
- expense → Stores expense records
- investment → Stores investment records

Each collection is designed using Mongoose schemas.

---

## Running Backend Server

From backend folder:

```bash
node server.js
```

Or if using nodemon:

```bash
npx nodemon server.js
```

Backend typically runs at:

http://localhost:5000

---

## Authentication

- Passwords are hashed using bcrypt
- JWT tokens are generated upon login
- Protected routes require token verification
- CORS enabled for frontend-backend communication

---

## Features

User Features:
- Secure registration and login
- Add income records
- Add expense records
- Add investment records
- View summarized financial dashboard
- Visualize financial data using charts

Admin/Development Features:
- Fake data generation script
- JWT-protected routes
- Environment-based configuration

---

## Security Best Practices

- Database credentials stored in `.env`
- Passwords hashed using bcrypt
- JWT-based authentication
- `.env` excluded via `.gitignore`

---

## Project Status

Fully functional full-stack financial tracking application with:

- React (Vite) frontend
- Express backend
- MongoDB Atlas cloud database
- JWT authentication
- Data visualization with charts

Designed for scalability and further feature enhancements.

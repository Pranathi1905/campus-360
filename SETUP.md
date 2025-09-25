# Campus 360 Setup Guide

## 🚀 Quick Start (Local Development)

### 1. Backend Setup
```bash
cd backend
npm install
```

### 2. Database Setup (Choose One)

#### Option A: MongoDB Atlas (Recommended - Free Cloud Database)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. Create `.env` file in backend folder:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/campus-360?retryWrites=true&w=majority
   JWT_SECRET=your-secret-key-here
   ```

#### Option B: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. Create `.env` file in backend folder:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/campus-360
   JWT_SECRET=your-secret-key-here
   ```

### 3. Start Backend
```bash
cd backend
npm start
```
Server will run on http://localhost:5000

### 4. Frontend Setup
```bash
cd frontend
npm install
npm start
```

## 🔧 Configuration

### API URLs
- **Local**: http://localhost:5000
- **Production**: Your Vercel URL (if you want to deploy later)

### Switch Between Configs
```bash
cd frontend/scripts
node switch-api.js local      # Use local backend
node switch-api.js production # Use production backend
```

## 📱 Testing
1. Backend: http://localhost:5000 (should show "Hello World")
2. Frontend: Use Expo Go app or web browser
3. Try login/register - should work with local backend

## 🚨 Troubleshooting

### Backend won't start
- Check if MongoDB is running/connected
- Verify `.env` file exists with correct values
- Check if port 5000 is available

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check `frontend/env.config.js` has correct URL
- Restart frontend after changing config

### Login/Register not working
- Check backend console for errors
- Verify MongoDB connection
- Check if user routes are working

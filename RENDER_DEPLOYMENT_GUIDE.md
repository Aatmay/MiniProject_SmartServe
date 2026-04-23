# SmartServe - Complete Render Deployment Guide

> A comprehensive guide to deploy the SmartServe application on Render for the first time. This guide covers deploying three independent services: Frontend (React), Backend (Node.js/Express), and ML Service (Python/Flask).

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Project Structure Overview](#project-structure-overview)
3. [Part 1: Prepare Your GitHub Repository](#part-1-prepare-your-github-repository)
4. [Part 2: Deploy the Backend (Node.js/Express)](#part-2-deploy-the-backend-nodejs-express)
5. [Part 3: Deploy the ML Service (Python/Flask)](#part-3-deploy-the-ml-service-pythonflask)
6. [Part 4: Deploy the Frontend (React)](#part-4-deploy-the-frontend-react)
7. [Post-Deployment Configuration](#post-deployment-configuration)
8. [Testing & Verification](#testing--verification)
9. [Troubleshooting](#troubleshooting)
10. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Pre-Deployment Checklist

Before you start, ensure you have:

- [ ] A GitHub account (required to connect Render to your repository)
- [ ] Git installed on your local machine
- [ ] Node.js & npm installed
- [ ] Python 3.8+ installed
- [ ] All code committed and pushed to GitHub
- [ ] Environment variables documented
- [ ] A Render account (free tier available at [render.com](https://render.com))
- [ ] MongoDB Atlas account for database (free tier available)

---

## Project Structure Overview

Your SmartServe project has three independent services:

```
SMARTSERVE_MINIPROJECT/
├── smartserve-backend/          # Node.js API (Express)
│   ├── package.json
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── utils/
├── smartserve-frontend/         # React Application
│   ├── package.json
│   ├── src/
│   ├── public/
│   └── build/  (created after npm run build)
├── smartserve-ml/               # Python Flask API
│   ├── app.py
│   ├── model.py
│   ├── requirements.txt
│   └── dataset.csv
└── RENDER_DEPLOYMENT_GUIDE.md   # This file
```

Each service will run independently on Render:
- **Backend**: Port 5000 (Express API)
- **ML Service**: Port 8000 (Flask API)
- **Frontend**: Port 3000 (React - served as static)

---

## Part 1: Prepare Your GitHub Repository

### Step 1.1: Initialize Git (if not already done)

```bash
cd SMARTSERVE_MINIPROJECT
git init
git add .
git commit -m "Initial commit: SmartServe application with Backend, Frontend, and ML services"
```

### Step 1.2: Create `.gitignore` File

Create a `.gitignore` file in the root directory:

```
# Dependencies
node_modules/
__pycache__/
*.pyc
*.pyo
venv/
env/

# Environment variables
.env
.env.local
.env.*.local

# Build outputs
/smartserve-frontend/build/
/smartserve-backend/dist/

# Logs
*.log
npm-debug.log*
yarn-debug.log*

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
```

### Step 1.3: Create Backend `.env` Template

Create `smartserve-backend/.env.example`:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
NODE_ENV=production
JWT_SECRET=your_jwt_secret_key
CORS_ORIGIN=https://your-frontend-url.onrender.com
ML_SERVICE_URL=https://your-ml-service.onrender.com
```

### Step 1.4: Create ML Service `.env` Template

Create `smartserve-ml/.env.example`:

```
FLASK_ENV=production
FLASK_APP=app.py
PORT=8000
```

### Step 1.5: Prepare Requirements Files

#### For Backend - Create or Update `smartserve-backend/package.json`

Make sure it includes:

```json
{
  "name": "smartserve-backend",
  "version": "1.0.0",
  "description": "SmartServe Backend API",
  "main": "server.js",
  "engines": {
    "node": "18.x",
    "npm": "9.x"
  },
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "axios": "^1.4.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}
```

#### For ML Service - Create `smartserve-ml/requirements.txt`

```
Flask==2.3.2
Flask-CORS==4.0.0
pandas==2.0.3
scikit-learn==1.3.0
numpy==1.24.3
python-dotenv==1.0.0
gunicorn==20.1.0
```

#### For Frontend - `smartserve-frontend/package.json`

Already configured. Verify it has the correct scripts.

### Step 1.6: Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/smartserve.git
git branch -M main
git push -u origin main
```

---

## Part 2: Deploy the Backend (Node.js/Express)

### Step 2.1: Set Up MongoDB Atlas (Database)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or log in
3. Create a new cluster (M0 Free Tier is sufficient)
4. Go to Database Access → Add a Database User
   - Username: `smartserve_user`
   - Password: Generate a strong password
5. Go to Network Access → Add Current IP Address (or Allow Access from Anywhere: 0.0.0.0/0)
6. Click "Connect" on your cluster
7. Select "Connect your application"
8. Copy the connection string (MongoDB URI)
9. Replace `<password>` with your database user password

Your MongoDB URI will look like:
```
mongodb+srv://smartserve_user:PASSWORD@cluster.mongodb.net/smartserve?retryWrites=true&w=majority
```

### Step 2.2: Create Render Web Service for Backend

1. Log in to [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Fill in the following details:

   | Field | Value |
   |-------|-------|
   | **Name** | `smartserve-backend` |
   | **Environment** | `Node` |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |
   | **Plan** | Free (for testing) or Starter ($7/month) for production |

5. Click **"Create Web Service"**

### Step 2.3: Set Environment Variables for Backend

1. In Render dashboard, go to your backend service
2. Click **"Environment"** tab
3. Add the following environment variables:

   ```
   NODE_ENV              = production
   PORT                  = 5000
   MONGODB_URI           = mongodb+srv://smartserve_user:PASSWORD@cluster.mongodb.net/smartserve?retryWrites=true&w=majority
   JWT_SECRET            = your_very_secure_random_string_here
   CORS_ORIGIN           = https://smartserve-frontend.onrender.com
   ML_SERVICE_URL        = https://smartserve-ml.onrender.com
   ```

4. Click **"Save Changes"**

### Step 2.4: Update Backend Code for Production

Update `smartserve-backend/server.js`:

```javascript
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');

dotenv.config();
connectDB();

const app = express();

// CORS — allow frontend to talk to backend
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const foodLogRoutes = require('./routes/foodLogRoutes');
const predictionRoutes = require('./routes/predictionRoutes');
const alertRoutes = require('./routes/alertRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/food-logs', foodLogRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/alerts', alertRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'SmartServe API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### Step 2.5: Monitor Backend Deployment

1. In Render dashboard, click on your backend service
2. Go to **"Logs"** tab to monitor the build and startup process
3. Wait for the service to show as **"Live"** (green status)
4. Note the service URL (e.g., `https://smartserve-backend.onrender.com`)

---

## Part 3: Deploy the ML Service (Python/Flask)

### Step 3.1: Update ML Service Configuration

Update `smartserve-ml/app.py` for production:

```python
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from model import load_dataset, train_model, predict
from datetime import datetime

app = Flask(__name__)

# CORS configuration
cors_origin = os.getenv('CORS_ORIGIN', 'http://localhost:3000')
CORS(app, origins=[cors_origin, 'http://localhost:3000'])

# Load and train model on startup
print("Loading dataset and training Random Forest model...")
df = load_dataset()
model, label_encoder, r2, mae, dataset_size = train_model(df)
print(f"Model trained successfully!")
print(f"Dataset size: {dataset_size} records")
print(f"R² Score: {r2:.4f}")
print(f"MAE: {mae:.4f} kg")

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': 'SmartServe ML API is running',
        'model': 'Random Forest Regressor',
        'dataset_size': dataset_size,
        'r2_score': round(r2, 4),
        'mae_kg': round(mae, 4)
    })

@app.route('/predict', methods=['POST'])
def make_prediction():
    try:
        data = request.get_json()

        meal_type          = data.get('meal_type', 'lunch')
        expected_attendance = int(data.get('expected_attendance', 100))
        date_str           = data.get('date', str(datetime.now().date()))

        # Extract day of week and month from date
        date_obj    = datetime.strptime(date_str, '%Y-%m-%d')
        day_of_week = date_obj.weekday() + 1
        month       = date_obj.month

        # Get prediction from ML model
        predicted_quantity = predict(
            model,
            label_encoder,
            meal_type,
            expected_attendance,
            day_of_week,
            month
        )

        if r2 >= 0.90:
            confidence = 'high'
        elif r2 >= 0.75:
            confidence = 'medium'
        else:
            confidence = 'low'

        return jsonify({
            'success': True,
            'predicted_quantity': predicted_quantity,
            'confidence': confidence,
            'r2_score': round(r2, 4),
            'mae_kg': round(mae, 4)
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/model-info', methods=['GET'])
def model_info():
    return jsonify({
        'model_type': 'Random Forest Regressor',
        'dataset_size': dataset_size,
        'r2_score': round(r2, 4),
        'mae_kg': round(mae, 4)
    })

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=False)
```

### Step 3.2: Create Procfile for ML Service

Create `smartserve-ml/Procfile`:

```
web: gunicorn --workers 1 --worker-class sync --bind 0.0.0.0:$PORT app:app
```

### Step 3.3: Create Render Web Service for ML

1. In Render dashboard, click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Fill in the following details:

   | Field | Value |
   |-------|-------|
   | **Name** | `smartserve-ml` |
   | **Environment** | `Python 3` |
   | **Build Command** | `pip install -r smartserve-ml/requirements.txt` |
   | **Start Command** | `gunicorn --workers 1 --worker-class sync --chdir smartserve-ml --bind 0.0.0.0:$PORT app:app` |
   | **Plan** | Free or Starter |

4. Click **"Create Web Service"**

### Step 3.4: Set Environment Variables for ML Service

1. Go to your ML service in Render dashboard
2. Click **"Environment"** tab
3. Add environment variables:

   ```
   FLASK_ENV          = production
   FLASK_APP          = app.py
   PORT                = 8000
   CORS_ORIGIN         = https://smartserve-backend.onrender.com
   ```

4. Click **"Save Changes"**

### Step 3.5: Monitor ML Service Deployment

1. Go to **"Logs"** tab
2. Wait for deployment to complete (green "Live" status)
3. Note the service URL (e.g., `https://smartserve-ml.onrender.com`)

---

## Part 4: Deploy the Frontend (React)

### Step 4.1: Update Frontend API Configuration

Update `smartserve-frontend/src/api/axios.js`:

```javascript
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const ML_API_URL = process.env.REACT_APP_ML_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
export { ML_API_URL };
```

### Step 4.2: Create `.env.production` for Frontend

Create `smartserve-frontend/.env.production`:

```
REACT_APP_API_URL=https://smartserve-backend.onrender.com/api
REACT_APP_ML_URL=https://smartserve-ml.onrender.com
```

### Step 4.3: Create Static Site Service on Render

1. In Render dashboard, click **"New +"** → **"Static Site"**
2. Connect your GitHub repository
3. Fill in the following details:

   | Field | Value |
   |-------|-------|
   | **Name** | `smartserve-frontend` |
   | **Build Command** | `cd smartserve-frontend && npm install && npm run build` |
   | **Publish Directory** | `smartserve-frontend/build` |
   | **Plan** | Free or Starter |

4. Click **"Create Static Site"**

### Step 4.4: Update Environment Variables for Frontend

1. Go to your frontend static site in Render dashboard
2. Click **"Environment"** tab
3. Add environment variables:

   ```
   REACT_APP_API_URL       = https://smartserve-backend.onrender.com/api
   REACT_APP_ML_URL        = https://smartserve-ml.onrender.com
   ```

4. Click **"Save Changes"**

### Step 4.5: Monitor Frontend Deployment

1. Go to **"Logs"** tab
2. Wait for build and deployment to complete
3. Once complete, you'll get a live URL (e.g., `https://smartserve-frontend.onrender.com`)

---

## Part 5: Post-Deployment Configuration

### Step 5.1: Update Backend CORS Settings (Final)

Now that you have all three service URLs, update your backend:

1. Go to your backend service in Render
2. Click **"Environment"** tab
3. Update `CORS_ORIGIN`:

   ```
   CORS_ORIGIN = https://smartserve-frontend.onrender.com
   ```

4. The service will automatically redeploy

### Step 5.2: Update ML Service CORS Settings (Final)

1. Go to your ML service in Render
2. Click **"Environment"** tab
3. Update `CORS_ORIGIN`:

   ```
   CORS_ORIGIN = https://smartserve-backend.onrender.com
   ```

4. The service will automatically redeploy

### Step 5.3: Verify All Services are Running

1. Backend Health Check:
   ```
   curl https://smartserve-backend.onrender.com/
   ```
   Should return: `{"message": "SmartServe API is running"}`

2. ML Service Health Check:
   ```
   curl https://smartserve-ml.onrender.com/
   ```
   Should return: ML API running message

3. Frontend Access:
   Visit `https://smartserve-frontend.onrender.com` in your browser

---

## Part 6: Testing & Verification

### Step 6.1: Test Backend API

```bash
# Test basic endpoint
curl https://smartserve-backend.onrender.com/

# Test with your actual API endpoints
curl -X GET https://smartserve-backend.onrender.com/api/predictions
```

### Step 6.2: Test ML Service

```bash
# Test prediction endpoint
curl -X POST https://smartserve-ml.onrender.com/predict \
  -H "Content-Type: application/json" \
  -d '{"meal_type": "lunch", "expected_attendance": 100, "date": "2024-04-23"}'
```

### Step 6.3: Test Frontend Integration

1. Visit `https://smartserve-frontend.onrender.com`
2. Test login/signup functionality
3. Test data submission to backend
4. Test predictions with ML service
5. Check browser console for any errors

### Step 6.4: Check Logs for Errors

For each service:
1. Go to Render dashboard
2. Click on the service
3. Open **"Logs"** tab
4. Look for any error messages or warnings

---

## Part 7: Troubleshooting

### Issue: "CORS Error" or "Failed to fetch"

**Solution:**
1. Check that the CORS_ORIGIN environment variable is correctly set
2. Verify frontend URL matches CORS_ORIGIN
3. Ensure services are deployed at correct URLs
4. Check browser console for exact error message

### Issue: "Cannot connect to database"

**Solution:**
1. Verify MongoDB URI is correct in environment variables
2. Check that your IP is whitelisted in MongoDB Atlas (or allow all IPs: 0.0.0.0/0)
3. Ensure database user credentials are correct
4. Check backend logs for connection errors

### Issue: "ML Service returns 500 error"

**Solution:**
1. Check `smartserve-ml/requirements.txt` has all dependencies
2. Verify `dataset.csv` is in the correct location
3. Check ML service logs for specific error
4. Ensure all model.py functions are working correctly

### Issue: "Frontend shows blank page"

**Solution:**
1. Clear browser cache (Ctrl+Shift+Del)
2. Check browser console for JavaScript errors
3. Verify build command created `build/` folder
4. Check that environment variables are set in Render

### Issue: "Service keeps crashing after deployment"

**Solution:**
1. Check logs for error messages
2. Verify all environment variables are set
3. Check that port numbers are correct
4. Ensure required dependencies are in package.json or requirements.txt

---

## Part 8: Monitoring & Maintenance

### Enable Notifications

1. Go to Render dashboard
2. Click your profile → **"Preferences"**
3. Enable notifications for deployment status and errors

### View Service Metrics

1. Click on each service in Render dashboard
2. Go to **"Metrics"** tab to see:
   - CPU usage
   - Memory usage
   - Response time
   - Error rate

### Restart Services

If needed to restart a service:
1. Go to the service
2. Click **"Manual Deploy"** → **"Deploy latest commit"**
3. Or click the "..." menu → **"Restart"**

### Update Services

When you update code:

```bash
git add .
git commit -m "Update: Description of changes"
git push origin main
```

Render will automatically redeploy your services.

### Monitoring Best Practices

- Check logs regularly for errors
- Set up email alerts in Render preferences
- Monitor database storage in MongoDB Atlas
- Keep dependencies updated
- Regularly test all features

---

## Part 9: Production Checklist

Before going live, ensure:

- [ ] Backend API is responding correctly
- [ ] ML Service is making accurate predictions
- [ ] Frontend loads and functions properly
- [ ] CORS is configured correctly
- [ ] Database is secure (strong passwords, IP whitelist if needed)
- [ ] Environment variables are all set
- [ ] All services show "Live" status (green)
- [ ] Error handling is in place
- [ ] Logs are being generated properly
- [ ] Services auto-restart on failure
- [ ] Backups are configured for database

---

## Quick Reference URLs

After deployment, you'll have these URLs:

| Service | Type | Example URL |
|---------|------|-------------|
| **Backend** | Web Service | `https://smartserve-backend.onrender.com` |
| **ML Service** | Web Service | `https://smartserve-ml.onrender.com` |
| **Frontend** | Static Site | `https://smartserve-frontend.onrender.com` |

---

## Additional Resources

- [Render Documentation](https://render.com/docs)
- [MongoDB Atlas Docs](https://docs.mongodb.com/manual/)
- [Express.js Documentation](https://expressjs.com/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)

---

## Next Steps

1. Follow this guide step-by-step
2. Deploy each service in order: Backend → ML → Frontend
3. Test each service after deployment
4. Monitor logs and performance
5. Make adjustments as needed
6. Keep your GitHub repository updated

---

**Happy Deploying! 🚀**

*Last Updated: April 23, 2026*
*For questions or issues, check the Troubleshooting section or consult the service logs.*

# Digital Chit Fund App - Setup Instructions

## Quick Start Guide

Follow these simple steps to get the Digital Chit Fund Management System up and running:

### 1. Prerequisites
Make sure you have the following installed on your system:
- **Node.js** (version 16 or higher) - Download from [nodejs.org](https://nodejs.org/)
- **MongoDB** (version 5.0 or higher) - Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- **Git** - Download from [git-scm.com](https://git-scm.com/)

### 2. Installation Steps

#### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd digital-chit-fund-app
```

#### Step 2: Install Dependencies
```bash
# Install all dependencies (root, server, and client)
npm run install-all
```

#### Step 3: Setup Environment Variables
```bash
# Copy the environment template
cp server/.env.example server/.env

# Edit the .env file and update these essential values:
nano server/.env
```

**Important Configuration:**
- `JWT_SECRET`: Generate a secure random string (e.g., `openssl rand -base64 32`)
- `MONGODB_URI`: Update if using a different MongoDB connection
- `CLIENT_URL`: Update if frontend runs on different port

#### Step 4: Start MongoDB
```bash
# Option 1: Using Docker (Recommended)
docker run -d -p 27017:27017 --name mongodb mongo:5.0

# Option 2: Using System Service
sudo systemctl start mongod
```

#### Step 5: Run the Application
```bash
# Start both frontend and backend together
npm run dev

# Or start them separately:
# Terminal 1 - Backend:
npm run server

# Terminal 2 - Frontend:
npm run client
```

### 3. Access the Application

Once started, you can access:

- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

### 4. First Time Setup

#### Create Your First Account
1. Visit http://localhost:3000
2. Click "Sign Up" 
3. Fill in your details:
   - Email address
   - Password (minimum 6 characters)
   - First and Last name
   - Phone number
4. Click "Create Account"

#### Create Your First Group
1. Go to Dashboard
2. Click "Create New Group"
3. Set group details:
   - Group name
   - Total amount to collect
   - Monthly contribution amount
   - Number of members
   - Duration in months
4. Click "Create Group"

### 5. Troubleshooting

#### Common Issues and Solutions

**Issue: Port Already in Use**
```bash
# Kill processes using ports 3000 or 5000
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

**Issue: MongoDB Connection Failed**
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB if not running
sudo systemctl start mongod
```

**Issue: Dependencies Not Installing**
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Issue: Build Failures**
```bash
# Clear frontend build cache
cd client
npm run build:clean
```

### 6. Development Tips

#### Using the Application
- **Dashboard**: Overview of all your groups and recent activity
- **Groups**: Create and manage chit fund groups
- **Payments**: Track contributions and due payments
- **Payouts**: Manage group payouts and winnings
- **Profile**: Update your personal information and preferences

#### Testing Features
1. **Create a Test Group**: Set up a small group (2-4 members) for testing
2. **Simulate Payments**: Record test payments to see the tracking in action
3. **Test Notifications**: Create different scenarios to trigger notifications
4. **Try Payouts**: Test different payout methods (lottery, bidding, etc.)

#### Key Features to Explore
- **Real-time Updates**: Open two browser windows to see live updates
- **Mobile Responsive**: Try the app on mobile devices
- **Group Management**: Add/remove members, update group rules
- **Analytics**: Check out the dashboard for insights and trends

### 7. Production Deployment

For production deployment:

1. **Update Environment Variables**:
   ```bash
   NODE_ENV=production
   JWT_SECRET=your-production-secret
   MONGODB_URI=your-production-mongodb-url
   ```

2. **Build the Application**:
   ```bash
   npm run build
   ```

3. **Use a Process Manager**:
   ```bash
   npm install -g pm2
   pm2 start server/index.js --name chit-fund-server
   ```

### 8. Getting Help

- **Documentation**: Check the main README.md for detailed information
- **Issues**: Report bugs or request features on GitHub
- **Community**: Join our community discussions

### 9. Next Steps

Once you have the application running:

1. **Explore Features**: Try all the core features
2. **Customize**: Modify the design and add your branding
3. **Extend**: Add new features based on your requirements
4. **Deploy**: Set up for production use

---

**Happy Chitting! 🎉**

The Digital Chit Fund Management System is now ready to help you manage community savings groups efficiently and securely.
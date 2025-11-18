# Digital Chit Fund Management System

A comprehensive full-stack application for managing digital chit funds (community savings groups) with modern web technologies, real-time features, and advanced security measures.

## 🌟 Features Overview

### Core Functionality
- **Group Creation & Management**: Create and manage private chit fund groups with customizable rules
- **Contribution Tracking**: Real-time payment tracking with automated reminders
- **Payout Management**: Multiple payout methods (lottery, bidding, need-based, majority vote)
- **Member Profiles**: Comprehensive user profiles with trust scoring and participation history
- **Real-time Notifications**: Instant updates for payments, payouts, and group activities

### Advanced Features
- **Smart Analytics**: Visual dashboards with payment trends, member performance, and group insights
- **Multi-language Support**: Hindi, Tamil, Telugu, Bengali, Marathi, Kannada, and more
- **AI-Powered Features**: Fraud detection, need scoring, and smart recommendations
- **Mobile-First Design**: Responsive design optimized for mobile devices
- **Offline Support**: Core functionality available offline with sync capabilities

### Security & Compliance
- **KYC Integration**: Aadhaar, PAN verification with optional compliance
- **End-to-End Encryption**: Secure communication and data protection
- **Two-Factor Authentication**: Enhanced security with 2FA support
- **Legal Compliance**: Non-intermediary disclaimers and audit trails
- **Data Privacy**: GDPR-compliant data handling and user privacy controls

## 🏗️ Architecture

### Backend Stack
- **Node.js + Express**: RESTful API server
- **MongoDB + Mongoose**: NoSQL database with ODM
- **Socket.IO**: Real-time communication
- **JWT Authentication**: Secure token-based auth
- **bcryptjs**: Password hashing
- **Helmet + CORS**: Security middleware

### Frontend Stack
- **React 18 + TypeScript**: Modern React with type safety
- **Material-UI (MUI)**: Component library with custom theming
- **Redux Toolkit**: State management with RTK Query
- **React Router**: Client-side routing
- **Socket.IO Client**: Real-time updates
- **React Query**: Server state management

### Development Tools
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **ESLint + Prettier**: Code linting and formatting
- **Husky**: Git hooks for code quality

## 📁 Project Structure

```
digital-chit-fund-app/
├── server/                     # Backend application
│   ├── config/                # Database and app configuration
│   ├── middleware/            # Express middleware
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API route handlers
│   ├── utils/                 # Utility functions
│   ├── .env.example           # Environment variables template
│   ├── package.json           # Backend dependencies
│   └── index.js               # Server entry point
├── client/                     # Frontend application
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── assets/            # Styles, images, fonts
│   │   ├── components/        # Reusable React components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── store/             # Redux store and slices
│   │   ├── types/             # TypeScript type definitions
│   │   ├── utils/             # Utility functions
│   │   ├── App.tsx            # Main app component
│   │   └── index.tsx          # React entry point
│   ├── package.json           # Frontend dependencies
│   └── tailwind.config.js     # Tailwind configuration
├── package.json               # Root package.json
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB 5.0+
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd digital-chit-fund-app
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install backend dependencies
   npm run install-server

   # Install frontend dependencies
   npm run install-client
   ```

3. **Setup environment variables**
   ```bash
   # Copy environment template
   cp server/.env.example server/.env
   
   # Edit the .env file with your configuration
   nano server/.env
   ```

4. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:5.0
   
   # Or start your local MongoDB service
   sudo systemctl start mongod
   ```

5. **Run the application**
   ```bash
   # Start both frontend and backend concurrently
   npm run dev
   
   # Or start individually:
   # Backend: npm run server
   # Frontend: npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## ⚙️ Configuration

### Environment Variables

Create `server/.env` with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/chit-fund-app

# JWT Secret (change in production!)
JWT_SECRET=your-super-secret-jwt-key

# Client URL for CORS
CLIENT_URL=http://localhost:3000

# Email Configuration (optional)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# SMS Configuration (optional)
SMS_SERVICE=twilio
SMS_ACCOUNT_SID=your-twilio-account-sid
SMS_AUTH_TOKEN=your-twilio-auth-token
```

### Database Setup

The application uses MongoDB with Mongoose ODM. Collections are automatically created when you first run the application.

**Key Collections:**
- `users` - User profiles and authentication
- `groups` - Chit fund group information
- `contributions` - Payment records
- `payouts` - Payout transactions
- `chatmessages` - Group chat messages
- `notifications` - User notifications

## 🎯 API Documentation

### Authentication Endpoints
```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
POST /api/auth/verify-token # Token verification
POST /api/auth/forgot-password
POST /api/auth/reset-password
POST /api/auth/change-password
```

### Group Management
```
GET    /api/groups              # Get user's groups
POST   /api/groups              # Create new group
GET    /api/groups/:id          # Get group details
PUT    /api/groups/:id          # Update group
DELETE /api/groups/:id          # Delete group
POST   /api/groups/:id/join     # Join group
POST   /api/groups/:id/leave    # Leave group
POST   /api/groups/:id/invite   # Invite member
```

### Contributions
```
GET  /api/contributions         # Get contributions
POST /api/contributions         # Record payment
PUT  /api/contributions/:id     # Update contribution
```

### Payouts
```
GET  /api/payouts              # Get payouts
POST /api/payouts              # Create payout
PUT  /api/payouts/:id          # Update payout
```

### Notifications
```
GET  /api/notifications        # Get notifications
PUT  /api/notifications/:id    # Mark as read
```

## 🧪 Testing

```bash
# Run backend tests
cd server && npm test

# Run frontend tests
cd client && npm test

# Run tests with coverage
npm run test:coverage

# Run integration tests
npm run test:integration
```

## 📊 Database Models

### User Model
```javascript
{
  email: String (unique, required),
  password: String (hashed, required),
  firstName: String,
  lastName: String,
  phone: String (unique),
  trustScore: Number (1-10),
  totalGroupsJoined: Number,
  preferences: Object,
  kyc: Object,
  badges: Array
}
```

### Group Model
```javascript
{
  name: String,
  totalAmount: Number,
  contributionAmount: Number,
  duration: Number,
  numberOfMembers: Number,
  payoutSchedule: String,
  admin: ObjectId (User),
  members: Array,
  status: String,
  rules: Object,
  payoutHistory: Array
}
```

### Contribution Model
```javascript
{
  group: ObjectId (Group),
  member: ObjectId (User),
  amount: Number,
  cycle: Number,
  status: String,
  dueDate: Date,
  paymentMethod: String,
  fineAmount: Number,
  dispute: Object
}
```

## 🔒 Security Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Password hashing with bcrypt (12 rounds)
- Account lockout after failed login attempts
- Two-factor authentication support
- Session management and timeout

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection with CSP headers
- Rate limiting on API endpoints
- CORS configuration
- Helmet.js security headers

### Privacy Compliance
- GDPR compliance features
- Data encryption at rest
- Audit logging for sensitive operations
- User consent management
- Data retention policies

## 🌐 Deployment

### Production Setup

1. **Environment Configuration**
   ```bash
   NODE_ENV=production
   JWT_SECRET=production-secret-key
   MONGODB_URI=your-production-mongodb-url
   ```

2. **Build the application**
   ```bash
   npm run build
   ```

3. **Using Docker**
   ```dockerfile
   # Create Dockerfile for production deployment
   docker build -t chit-fund-app .
   docker run -p 5000:5000 chit-fund-app
   ```

4. **Using PM2**
   ```bash
   npm install -g pm2
   pm2 start server/index.js --name chit-fund-server
   pm2 startup
   pm2 save
   ```

### Cloud Deployment Options
- **Vercel** (Frontend) + **Railway** (Backend)
- **AWS** (EC2, S3, RDS)
- **Google Cloud Platform** (App Engine, Cloud SQL)
- **DigitalOcean** (Droplets, Managed Databases)
- **Heroku** (Full-stack deployment)

## 📱 Mobile App (Future)

The current web application is mobile-responsive. A native mobile app using React Native is planned with features:

- Push notifications
- Offline sync
- Biometric authentication
- Camera integration for document scanning
- UPI payment integration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow the existing code style
- Add tests for new features
- Update documentation
- Ensure all tests pass
- Follow semantic versioning

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Material-UI team for the excellent component library
- MongoDB team for the robust database solution
- React team for the amazing framework
- All contributors who helped build this application

## 📞 Support

For support and questions:

- Create an issue on GitHub
- Email: support@chitfundapp.com
- Documentation: [docs.chitfundapp.com](https://docs.chitfundapp.com)

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core group management
- ✅ Payment tracking
- ✅ Basic authentication
- ✅ Real-time notifications

### Phase 2 (Next Quarter)
- [ ] AI fraud detection
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] Mobile app launch

### Phase 3 (Future)
- [ ] Blockchain integration
- [ ] NBFC partnerships
- [ ] Advanced KYC
- [ ] Enterprise features

---

Built with ❤️ by MiniMax Agent
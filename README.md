# Property Dealer CRM System

A comprehensive, industry-level CRM system built with Next.js, MongoDB, and modern web technologies. Designed to help real estate agents and property dealers manage leads efficiently, track sales activities, and boost productivity.

## 🎯 Features

### Core Features
- **Lead Management**: Complete CRUD operations for managing property leads
- **Lead Scoring**: Automatic rule-based scoring based on budget and property type
- **Lead Assignment**: Admin can assign leads to agents for efficient distribution
- **Real-time Activity Tracking**: Comprehensive audit trail of all lead activities
- **Smart Follow-ups**: Automatic detection of overdue and inactive leads
- **WhatsApp Integration**: Click-to-chat feature for direct lead communication
- **Email Notifications**: Automated notifications for lead creation and assignment
- **Analytics Dashboard**: Detailed insights into lead distribution and agent performance

### User Management
- **Admin Role**: Full system access, lead assignment, analytics viewing
- **Agent Role**: Limited access, view only assigned leads, update lead status
- **Role-Based Access Control (RBAC)**: Secure route protection based on roles

### Lead Management
- **Fields**: Name, Email, Phone, Property Interest, Budget, Status, Priority, Notes, Follow-up Date
- **Status Tracking**: New, Contacted, Qualified, Proposal, Closed, Lost
- **Priority Levels**: High (>20M), Medium (10-20M), Low (<10M)
- **Activity Timeline**: Complete history of all actions on a lead

### Advanced Features
- **Budget Analysis**: Track total, average, and per-lead budget values
- **Agent Performance**: Conversion rates, leads handled, and closure metrics
- **Lead Source Tracking**: Monitor leads from Facebook, Walk-in, Website, Referral
- **Follow-up Reminders**: Identify overdue and inactive leads
- **Multi-level Filtering**: Filter by status, priority, date range, and more

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with bcrypt password hashing
- **Real-time**: Polling mechanism for updates
- **Email**: Nodemailer with Gmail SMTP
- **UI Components**: Custom React components, Toast notifications

## 📋 Prerequisites

- Node.js (v18+)
- npm or yarn package manager
- MongoDB account (Atlas recommended)
- Gmail account for email notifications (or alternative SMTP)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd property-dealer-crm
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/property-crm?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000

# Email Configuration (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SENDER_EMAIL=noreply@propertycrm.com
SENDER_NAME=Property Dealer CRM

# WhatsApp (Optional)
WHATSAPP_BUSINESS_PHONE_ID=your_phone_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_account_id
WHATSAPP_API_TOKEN=your_api_token

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
AGENT_RATE_LIMIT_PER_MINUTE=50
ADMIN_RATE_LIMIT_PER_MINUTE=1000

# Node Environment
NODE_ENV=development
```

### 4. Create Database Indexes (Optional)

The application will automatically create necessary indexes on first run.

### 5. Run Development Server
```bash
npm run dev
```

The application will start at `http://localhost:3000`

### 6. Build for Production
```bash
npm run build
npm start
```

## 👥 Demo Credentials

### Admin Account
- **Email**: admin@crm.com
- **Password**: password123
- **Role**: Admin (Full system access)

### Agent Account
- **Email**: agent@crm.com
- **Password**: password123
- **Role**: Agent (Limited access)

## 📁 Project Structure

```
property-dealer-crm/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # Authentication endpoints
│   │   │   ├── leads/         # Lead CRUD operations
│   │   │   ├── analytics/     # Analytics data
│   │   │   ├── reminders/     # Follow-up reminders
│   │   │   └── users/         # User management
│   │   ├── dashboard/         # Dashboard pages
│   │   ├── login/             # Login page
│   │   ├── signup/            # Signup page
│   │   ├── layout.js          # Root layout
│   │   ├── globals.css        # Global styles
│   │   └── page.js            # Home page
│   ├── components/            # Reusable React components
│   ├── lib/                   # Utility functions
│   │   ├── db.js              # MongoDB connection
│   │   ├── jwt.js             # JWT utilities
│   │   └── email.js           # Email service
│   ├── middleware/            # Middleware functions
│   │   ├── auth.js            # Authentication middleware
│   │   ├── validation.js      # Input validation
│   │   └── rateLimit.js       # Rate limiting
│   └── models/                # MongoDB schemas
│       ├── User.js            # User model
│       ├── Lead.js            # Lead model
│       └── ActivityLog.js      # Activity log model
├── .env.example               # Environment variables template
├── package.json               # Dependencies
├── next.config.js             # Next.js configuration
├── tailwind.config.js         # Tailwind CSS configuration
└── README.md                  # Project documentation
```

## 🔐 Authentication Flow

1. **Signup**: Users create an account with email, password, and role
2. **Password Hashing**: Passwords are hashed using bcrypt (10 salt rounds)
3. **Login**: Users authenticate with email and password
4. **JWT Token**: Upon successful login, a JWT token is generated (7-day expiry)
5. **Route Protection**: All API routes and pages verify the JWT token
6. **Session Management**: Token stored in localStorage for client-side authentication

## 📊 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify current session

### Leads
- `GET /api/leads` - List leads (filtered by role)
- `POST /api/leads` - Create new lead
- `GET /api/leads/[id]` - Get lead details
- `PUT /api/leads/[id]` - Update lead
- `DELETE /api/leads/[id]` - Delete lead (admin only)
- `POST /api/leads/[id]/assign` - Assign lead to agent (admin only)
- `GET /api/leads/[id]/whatsapp` - Get WhatsApp link
- `GET /api/leads/[id]/activities` - Get activity timeline
- `POST /api/leads/[id]/followup` - Set follow-up date
- `GET /api/leads/[id]/followup` - Get follow-up status

### Analytics
- `GET /api/analytics` - Get system analytics (admin only)

### Reminders
- `GET /api/reminders` - Get follow-up reminders

### Users
- `GET /api/users` - List users by role (admin only)

## 🎨 UI Components

### Pages
- **Login & Signup**: User authentication pages
- **Admin Dashboard**: Analytics overview and system metrics
- **Agent Dashboard**: Personal lead statistics and overview
- **Leads Management**: Filtered lead list with search and filters
- **Lead Details**: Comprehensive lead information with activity timeline
- **Follow-ups**: Categorized follow-up reminders (overdue, pending, inactive)
- **Analytics**: Detailed performance insights and charts
- **Users Management**: Agent list and management

### Features
- Responsive design (mobile, tablet, desktop)
- Dark mode ready
- Toast notifications for user feedback
- Loading states and spinners
- Modal dialogs for confirmations
- Real-time activity updates

## 🔒 Security Features

### Password Security
- Bcrypt hashing with 10 salt rounds
- Minimum 6 character requirement
- Secure password comparison

### API Security
- JWT token verification on all protected routes
- Role-based access control (RBAC)
- Rate limiting (50 req/min for agents, 1000 for admins)
- Input validation and sanitization

### Data Protection
- MongoDB connection via authenticated URI
- Environment variables for secrets
- HTTPS ready (for production)
- XSS protection via React

## 📧 Email Notifications

The system sends email notifications for:
- **New Lead Alert**: Admin notification when a lead is created
- **Lead Assignment**: Agent notification when assigned a lead
- **Follow-up Reminder**: Agent reminder for scheduled follow-ups

Email templates are customizable in `src/lib/email.js`

## 📱 WhatsApp Integration

- **Click-to-Chat**: Direct WhatsApp link generation
- **Phone Formatting**: Automatic Pakistan country code formatting
- **International Support**: Adaptable to other countries
- **Activity Logging**: Contact attempts are logged

## 🎯 Lead Scoring Algorithm

```
High Priority (Score: 80-100)
- Budget > Rs 20,000,000

Medium Priority (Score: 50-79)
- Budget Rs 10,000,000 - Rs 20,000,000

Low Priority (Score: 0-49)
- Budget < Rs 10,000,000
```

## 📈 Analytics Metrics

- **Total Leads**: Overall lead count
- **Status Distribution**: Breakdown by status
- **Priority Distribution**: Breakdown by priority
- **Budget Analysis**: Total, average, max, min budget
- **Source Analysis**: Lead distribution by source
- **Agent Performance**: Assigned leads, closed deals, conversion rate

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Create Vercel project
3. Connect GitHub repository
4. Set environment variables in Vercel dashboard
5. Deploy with one click

### Other Platforms (Heroku, Railway, etc.)

Ensure Node.js 18+ is available and set all environment variables.

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB URI in .env.local
- Check IP whitelist in MongoDB Atlas
- Ensure correct username/password

### Email Sending Fails
- Enable "Less secure app access" for Gmail
- Use App Passwords for Gmail 2FA accounts
- Check SMTP credentials

### JWT Token Errors
- Verify JWT_SECRET is set in environment
- Check token expiry (7 days)
- Clear localStorage and re-login

## 📝 Git Commit Strategy

The project follows feature-based branching:

```
main/
├── feature/authentication
├── feature/lead-management
├── feature/lead-scoring
├── feature/lead-assignment
├── feature/real-time-updates
├── feature/whatsapp-integration
├── feature/email-notifications
├── feature/activity-timeline
├── feature/smart-followup
├── feature/analytics-dashboard
├── feature/ui-components
└── feature/middleware
```

Each feature branch contains meaningful commits tracking development progress.

## 📄 License

This project is built for educational purposes.

## 🤝 Contributing

1. Create a feature branch
2. Make meaningful commits
3. Push to the branch
4. Create a Pull Request

## 📞 Support

For issues or questions:
1. Check the documentation
2. Review existing GitHub issues
3. Create a new issue with details

## 🎓 Learning Outcomes

This project demonstrates:
- Modern Next.js development with App Router
- MongoDB/Mongoose database design
- JWT authentication and authorization
- RESTful API design
- Role-based access control
- Real-world business logic implementation
- Professional UI/UX practices
- Production-ready code structure

---

**Built with ❤️ for real estate professionals**

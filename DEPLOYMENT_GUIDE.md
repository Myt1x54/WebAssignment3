# Deployment & Testing Guide

## 📦 Deployment to Vercel

### Prerequisites
- GitHub account with repository
- Vercel account
- MongoDB Atlas account for production database

### Step-by-Step Deployment

#### 1. Prepare Repository for GitHub
```bash
# Initialize git if not done (skip if already initialized)
git init
git add -A
git commit -m "Initial commit: Property Dealer CRM System"

# Create a new repository on GitHub
# Then add remote
git remote add origin https://github.com/YOUR-USERNAME/property-dealer-crm.git
git branch -M main
git push -u origin main
```

#### 2. Setup MongoDB Atlas
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user with strong password
4. Whitelist your IP (or allow all: 0.0.0.0/0 for testing)
5. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/property-crm`

#### 3. Setup Gmail for Emails
1. Enable 2-Factor Authentication on Gmail
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use the 16-character password in SMTP_PASS

#### 4. Deploy to Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Select your GitHub repository
4. Add environment variables:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/property-crm
   JWT_SECRET=<random_secret_key>
   NEXTAUTH_SECRET=<random_secret_key>
   NEXTAUTH_URL=https://your-app.vercel.app
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=<16-char-app-password>
   SENDER_EMAIL=noreply@propertycrm.com
   SENDER_NAME=Property Dealer CRM
   ```
5. Click "Deploy"

#### 5. Verify Deployment
- Visit your Vercel URL
- Test login with demo credentials
- Check database connectivity
- Test email notifications

## 🧪 Local Testing

### Setup Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure .env.local
cp .env.example .env.local
# Edit with your local database credentials

# 3. Start MongoDB locally (if not using Atlas)
# macOS with Homebrew:
brew services start mongodb-community

# Windows with MongoDB installed:
# mongod

# 4. Start development server
npm run dev

# 5. Open browser
# Navigate to http://localhost:3000
```

### Test Scenarios

#### Authentication Testing
```
Test Case 1: User Signup
- Go to /signup
- Enter: name, email, password, phone, role
- Verify: User created in database
- Verify: Redirected to dashboard

Test Case 2: User Login
- Go to /login
- Enter: email, password
- Verify: Token stored in localStorage
- Verify: Redirected to appropriate dashboard

Test Case 3: Token Verification
- Login successfully
- Open DevTools > Application > LocalStorage
- Verify: 'token' and 'user' keys present
- Refresh page
- Verify: Still authenticated
```

#### Lead Management Testing
```
Test Case 1: Create Lead
- Login as admin or agent
- Click "New Lead"
- Fill all required fields
- Submit
- Verify: Lead appears in list
- Verify: Score calculated based on budget
- Verify: Activity logged

Test Case 2: Update Lead Status
- Click on a lead
- Change status
- Save
- Verify: Timeline updated
- Verify: Activity logged

Test Case 3: Filter Leads
- Go to leads list
- Apply status filter: "contacted"
- Apply priority filter: "high"
- Verify: Only matching leads shown
- Reset filters
- Verify: All leads shown again
```

#### Admin Features Testing
```
Test Case 1: Assign Lead
- Login as admin
- Open a lead detail
- Click "Assign to Agent"
- Select an agent
- Verify: Lead assigned
- Verify: Agent notification email sent
- Verify: Activity logged with agent name

Test Case 2: View Analytics
- Go to /dashboard/analytics
- Verify: All metrics display
- Verify: Charts show correct data
- Verify: Agent performance table populated

Test Case 3: Rate Limiting
- Make 51 requests in 1 minute as agent
- Verify: 429 error on 51st request
- Wait 1 minute
- Verify: Can make requests again
```

#### Agent Features Testing
```
Test Case 1: View Assigned Leads Only
- Login as agent with assigned leads
- Go to leads list
- Verify: Only own leads visible
- Verify: Cannot see other agent's leads

Test Case 2: Set Follow-up
- Click on a lead
- Click "Set Follow-up"
- Select future date
- Verify: Date saved
- Verify: Activity logged
- Go to /dashboard/followups
- Verify: Lead appears in "Pending"

Test Case 3: WhatsApp Integration
- Click "WhatsApp" on lead
- Verify: Opens wa.me link with correct number
- Verify: Phone number formatted with country code
```

#### Email Notification Testing
```
Test Case 1: Lead Creation Email
- Create new lead as admin
- Check admin email inbox
- Verify: Email received with lead details

Test Case 2: Lead Assignment Email
- Assign lead to agent
- Check agent email inbox
- Verify: Assignment notification received
- Verify: Link to lead details works

Note: Use Mailtrap or similar for testing if using Gmail limits
```

#### Follow-up System Testing
```
Test Case 1: Overdue Detection
- Create lead with follow-up date in past
- Go to /dashboard/followups
- Verify: Lead shown in "Overdue Follow-ups"
- Verify: Days overdue calculated correctly

Test Case 2: Pending Reminders
- Create lead with follow-up date 3 days from now
- Go to /dashboard/followups
- Verify: Lead shown in "Pending Follow-ups"
- Verify: Days until follow-up calculated

Test Case 3: Inactive Leads
- Create lead without follow-up
- Don't contact for 7+ days
- Go to /dashboard/followups
- Verify: Lead shown in "Inactive Leads"
```

#### Activity Timeline Testing
```
Test Case 1: Lead Creation Activity
- Create a new lead
- Click on lead
- Verify: "Lead created" activity shown
- Verify: Timestamp and user shown

Test Case 2: Status Change Activity
- Update lead status
- Verify: Activity logged
- Verify: Shows both old and new status

Test Case 3: Notes Update Activity
- Update lead notes
- Verify: Activity logged
- Verify: Description shows action
```

## 📊 Sample Data for Testing

### Admin Account
- **Email**: admin@crm.com
- **Password**: password123
- **Role**: admin
- **Can**: Create leads, assign to agents, view analytics

### Agent Accounts
- **Email**: agent@crm.com
- **Password**: password123
- **Role**: agent
- **Can**: View assigned leads, update status, set follow-ups

### Sample Leads for Testing
```json
[
  {
    "name": "Ahmed Hassan",
    "email": "ahmed@example.com",
    "phone": "+92 300 1234567",
    "propertyInterest": "residential",
    "budget": 25000000,
    "notes": "Looking for villa in DHA",
    "source": "facebook_ads"
  },
  {
    "name": "Fatima Ali",
    "email": "fatima@example.com",
    "phone": "+92 321 9876543",
    "propertyInterest": "commercial",
    "budget": 50000000,
    "notes": "Needs office space in Clifton",
    "source": "walk_in"
  },
  {
    "name": "Muhammad Khan",
    "email": "m.khan@example.com",
    "phone": "+92 333 5555555",
    "propertyInterest": "land",
    "budget": 8000000,
    "notes": "Investment property",
    "source": "website"
  }
]
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
```
Error: "connect ECONNREFUSED"
Solution:
1. Check MongoDB is running
2. Verify connection string in .env.local
3. Check IP whitelist in MongoDB Atlas
4. Use correct username/password
```

### Email Sending Fails
```
Error: "Invalid login or 535-5.7.8 Username and password not accepted"
Solution:
1. Enable Less Secure Apps or use App Passwords
2. Check SMTP credentials
3. Use Mailtrap for testing
4. Check Gmail account security settings
```

### JWT Token Issues
```
Error: "Invalid token" or "Token expired"
Solution:
1. Clear localStorage
2. Re-login to get new token
3. Check JWT_SECRET is set correctly
4. Verify token not expired (7 days)
```

### CORS Issues
```
Error: "CORS policy: No 'Access-Control-Allow-Origin' header"
Solution:
1. This shouldn't occur in same-origin requests
2. Verify API calls use /api/* paths
3. Check headers in axios calls
```

## 📈 Performance Optimization

### Database Optimization
- Indexes created on frequently queried fields
- Pagination implemented (default 10 items)
- Lean queries for non-referenced data

### Frontend Optimization
- Next.js automatic code splitting
- Image optimization via Next.js
- CSS minification with Tailwind
- Efficient state management

### API Optimization
- Request validation early
- Database queries optimized
- Error handling efficient
- Response compression supported

## 🔒 Security Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to strong random string
- [ ] Change NEXTAUTH_SECRET to strong random string
- [ ] Use production MongoDB database
- [ ] Enable MongoDB IP whitelist (not 0.0.0.0/0)
- [ ] Configure HTTPS only
- [ ] Set secure cookies flag
- [ ] Enable CORS if needed
- [ ] Setup rate limiting properly
- [ ] Use App Passwords for Gmail (not main password)
- [ ] Never commit .env files
- [ ] Enable two-factor authentication

## 📞 Support & Issues

### Getting Help
1. Check README.md for setup instructions
2. Review IMPLEMENTATION_GUIDE.md for features
3. Check error messages and logs
4. Review code comments for implementation details

### Reporting Issues
When reporting issues, include:
- Error message and stack trace
- Steps to reproduce
- Expected vs actual behavior
- Browser/node version
- Environment (local/deployed)

## 🎓 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Mongoose](https://mongoosejs.com)
- [Tailwind CSS](https://tailwindcss.com)
- [JWT Authentication](https://jwt.io)
- [RESTful API Design](https://restfulapi.net)

---

**Last Updated**: 2024
**Status**: Production Ready

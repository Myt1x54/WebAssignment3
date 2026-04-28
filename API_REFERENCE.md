# API Quick Reference

## Base URL
```
http://localhost:3000/api
https://your-deployed-app.vercel.app/api
```

## Authentication Routes

### Signup
```
POST /auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+92 300 1234567",
  "role": "agent"  // "admin" or "agent"
}

Response: 200 OK
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "agent"
  }
}
```

### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "token": "eyJhbGc...",
  "user": { ... }
}
```

### Verify Token
```
GET /auth/verify
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "user": { ... }
}
```

## Leads Routes

### List Leads
```
GET /leads?status=new&priority=high&page=1&limit=10
Authorization: Bearer {token}

Query Parameters:
- status: new, contacted, qualified, negotiating, closed, lost
- priority: high, medium, low
- page: page number (default 1)
- limit: items per page (default 10)

Response: 200 OK
{
  "success": true,
  "leads": [
    {
      "_id": "...",
      "name": "Ahmed Hassan",
      "email": "ahmed@example.com",
      "phone": "+92 300 1234567",
      "budget": 15000000,
      "status": "new",
      "priority": "high",
      "score": 85,
      "assignedTo": { ... },
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

### Create Lead
```
POST /leads
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Ahmed Hassan",
  "email": "ahmed@example.com",
  "phone": "+92 300 1234567",
  "propertyInterest": "residential",  // residential, commercial, land
  "budget": 15000000,
  "notes": "Looking for villa in DHA",
  "source": "facebook_ads",  // facebook_ads, walk_in, website, referral
  "tags": ["urgent", "high-value"]
}

Response: 201 Created
{
  "success": true,
  "lead": {
    "_id": "...",
    "name": "Ahmed Hassan",
    "score": 85,
    "priority": "high",
    "status": "new",
    ...
  }
}
```

### Get Lead Details
```
GET /leads/{id}
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "lead": {
    "_id": "...",
    "name": "Ahmed Hassan",
    "email": "ahmed@example.com",
    "phone": "+92 300 1234567",
    "budget": 15000000,
    "status": "new",
    "priority": "high",
    "score": 85,
    "notes": "Looking for villa in DHA",
    "propertyInterest": "residential",
    "assignedTo": {
      "_id": "...",
      "name": "Agent Name",
      "email": "agent@crm.com"
    },
    "followUpDate": "2024-02-15T10:00:00Z",
    "lastContactedAt": "2024-01-15T10:00:00Z",
    "activities": [
      {
        "_id": "...",
        "action": "lead_created",
        "description": "Lead created by admin",
        "user": { ... },
        "timestamp": "2024-01-15T10:00:00Z"
      }
    ],
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

### Update Lead
```
PUT /leads/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "contacted",
  "notes": "Called customer, interested in property",
  "followUpDate": "2024-02-15T10:00:00Z",
  "tags": ["hot", "follow-up-needed"]
}

Response: 200 OK
{
  "success": true,
  "lead": { ... }
}
```

### Delete Lead
```
DELETE /leads/{id}
Authorization: Bearer {token}
Role: admin only

Response: 200 OK
{
  "success": true,
  "message": "Lead deleted successfully"
}
```

## Lead Assignment

### Assign Lead to Agent
```
POST /leads/{id}/assign
Authorization: Bearer {token}
Role: admin only
Content-Type: application/json

{
  "agentId": "user_id"
}

Response: 200 OK
{
  "success": true,
  "lead": {
    "_id": "...",
    "assignedTo": {
      "_id": "...",
      "name": "Agent Name",
      "email": "agent@crm.com"
    }
  }
}

Side Effect:
- Email sent to agent with assignment details
- Activity logged: "Lead assigned to Agent Name"
```

## WhatsApp Integration

### Get WhatsApp URL
```
GET /leads/{id}/whatsapp
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "whatsappUrl": "https://wa.me/923001234567"
}

Usage:
- Open URL in browser or app
- Automatically opens WhatsApp with lead's phone number
```

## Activities & Timeline

### Get Lead Activities
```
GET /leads/{id}/activities?page=1&limit=10
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "activities": [
    {
      "_id": "...",
      "action": "status_changed",
      "description": "Status changed from 'new' to 'contacted'",
      "changes": {
        "from": "new",
        "to": "contacted"
      },
      "user": {
        "_id": "...",
        "name": "Agent Name",
        "email": "agent@crm.com"
      },
      "timestamp": "2024-01-16T14:30:00Z"
    },
    {
      "_id": "...",
      "action": "lead_created",
      "description": "Lead created",
      "user": { ... },
      "timestamp": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": { ... }
}
```

## Follow-ups

### Set/Update Follow-up Date
```
POST /leads/{id}/followup
Authorization: Bearer {token}
Content-Type: application/json

{
  "followUpDate": "2024-02-20T10:00:00Z"
}

Response: 200 OK
{
  "success": true,
  "lead": {
    "_id": "...",
    "followUpDate": "2024-02-20T10:00:00Z"
  }
}
```

### Get Follow-up Info
```
GET /leads/{id}/followup
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "followUp": {
    "followUpDate": "2024-02-20T10:00:00Z",
    "lastContactedAt": "2024-01-16T14:30:00Z",
    "isOverdue": false,
    "daysSinceContact": 1,
    "daysUntilFollowUp": 36
  }
}
```

### Get All Reminders
```
GET /reminders
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "reminders": {
    "overdue": [
      {
        "_id": "...",
        "name": "Ahmed Hassan",
        "followUpDate": "2024-01-10T10:00:00Z",
        "daysOverdue": 5
      }
    ],
    "pending": [
      {
        "_id": "...",
        "name": "Fatima Ali",
        "followUpDate": "2024-02-20T10:00:00Z",
        "daysUntilFollowUp": 36
      }
    ],
    "inactive": [
      {
        "_id": "...",
        "name": "Muhammad Khan",
        "lastContactedAt": "2024-01-08T10:00:00Z",
        "daysSinceContact": 8
      }
    ]
  }
}
```

## Analytics

### Get Dashboard Analytics
```
GET /analytics
Authorization: Bearer {token}
Role: admin only

Response: 200 OK
{
  "success": true,
  "analytics": {
    "totalLeads": 45,
    "statusDistribution": {
      "new": 10,
      "contacted": 15,
      "qualified": 8,
      "negotiating": 5,
      "closed": 5,
      "lost": 2
    },
    "priorityDistribution": {
      "high": 15,
      "medium": 20,
      "low": 10
    },
    "agentPerformance": [
      {
        "agent": {
          "_id": "...",
          "name": "Agent 1",
          "email": "agent1@crm.com"
        },
        "assigned": 10,
        "inProgress": 7,
        "closed": 3,
        "conversionRate": 30
      }
    ],
    "budgetAnalysis": {
      "total": 450000000,
      "average": 10000000,
      "max": 50000000,
      "min": 2000000
    },
    "sourceDistribution": {
      "facebook_ads": 15,
      "walk_in": 12,
      "website": 10,
      "referral": 8
    }
  }
}
```

## User Management

### Get All Users (Agents)
```
GET /users
Authorization: Bearer {token}
Role: admin only

Response: 200 OK
{
  "success": true,
  "users": [
    {
      "_id": "...",
      "name": "Agent 1",
      "email": "agent1@crm.com",
      "phone": "+92 300 1234567",
      "role": "agent",
      "isActive": true,
      "createdAt": "2024-01-10T10:00:00Z"
    }
  ]
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error",
  "errors": {
    "email": "Email is required and must be valid",
    "budget": "Budget must be a positive number"
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized: Invalid or missing token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Forbidden: You do not have permission to perform this action"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Lead not found"
}
```

### 429 Too Many Requests
```json
{
  "success": false,
  "message": "Rate limit exceeded. Max 50 requests per minute for agents"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "error details"
}
```

## Status Codes Reference

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication failed |
| 403 | Forbidden - No permission |
| 404 | Not Found - Resource not found |
| 429 | Too Many Requests - Rate limited |
| 500 | Server Error - Internal issue |

## Rate Limiting

**Agent**: 50 requests per minute
**Admin**: 1000 requests per minute

Headers in response:
```
X-RateLimit-Limit: 50
X-RateLimit-Remaining: 49
X-RateLimit-Reset: 1234567890
```

## Data Types & Enums

### Lead Status
- `new` - Newly created lead
- `contacted` - Initial contact made
- `qualified` - Lead verified as potential customer
- `negotiating` - In negotiation phase
- `closed` - Deal closed successfully
- `lost` - Lead lost to competitor

### Lead Priority
- `high` - Budget > Rs 20 Million
- `medium` - Budget Rs 10-20 Million
- `low` - Budget < Rs 10 Million

### Property Interest
- `residential` - Residential property
- `commercial` - Commercial property
- `land` - Land property

### Lead Source
- `facebook_ads` - Facebook advertisements
- `walk_in` - Walk-in customer
- `website` - Website inquiry
- `referral` - Customer referral

### Activity Actions
- `lead_created` - Lead created
- `lead_updated` - Lead information updated
- `status_changed` - Lead status changed
- `assigned` - Lead assigned to agent
- `reassigned` - Lead reassigned to different agent
- `notes_added` - Notes added to lead
- `follow_up_set` - Follow-up date set
- `contacted` - Lead contacted
- `lead_deleted` - Lead deleted
- `follow_up_completed` - Follow-up completed

---

**Last Updated**: 2024
**Version**: 1.0.0

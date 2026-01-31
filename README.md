# PulseBoard - Marketing & Integrations Dashboard

A portfolio-grade full-stack marketing dashboard demonstrating production-ready architecture with Next.js, NestJS, and Firebase.

## 🎯 What This Demonstrates

- **Full-Stack Architecture**: Separate Next.js frontend and NestJS backend
- **Firebase Integration**: Auth + Firestore for authentication and data
- **REST API Design**: Proper endpoints with validation and error handling
- **Third-Party Integration**: Webhook receiver for external services
- **TypeScript Throughout**: Type-safe code on both frontend and backend
- **Clean Code Practices**: Modular architecture, reusable components, proper separation of concerns

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14, React, TypeScript, Tailwind CSS |
| **Backend** | NestJS, TypeScript, class-validator |
| **Database** | Firebase Firestore |
| **Auth** | Firebase Authentication |
| **Deployment** | Vercel (frontend), Railway/Render (backend) |

## 📁 Project Structure

```
pulseboard/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   ├── components/       # Reusable UI components
│   │   ├── lib/              # Firebase, API client
│   │   └── hooks/            # Custom React hooks
│   └── ...
│
├── backend/                  # NestJS application
│   ├── src/
│   │   ├── firebase/         # Firebase Admin SDK
│   │   ├── campaigns/        # Campaigns CRUD module
│   │   ├── events/           # Webhook handling
│   │   ├── analytics/        # Dashboard stats
│   │   ├── email/            # Email service (mock)
│   │   └── common/           # Guards, filters, decorators
│   └── ...
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project (free tier works)

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd pulseboard

# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies
cd ../backend && npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (or use existing)
3. Enable **Authentication** → Email/Password provider
4. Enable **Firestore Database** → Start in test mode
5. Go to Project Settings → Service Accounts → Generate new private key
6. Save the JSON file as `backend/firebase-service-account.json`
7. Go to Project Settings → Your Apps → Add Web App
8. Copy the config values for the frontend

### 3. Environment Variables

**Backend** (`backend/.env`):
```env
PORT=3001
FRONTEND_URL=http://localhost:3000
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. Run Development Servers

```bash
# Terminal 1: Backend
cd backend && npm run start:dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔌 API Endpoints

### Authentication
All endpoints (except webhooks) require `Authorization: Bearer <firebase-id-token>`

### Campaigns
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/campaigns` | List user's campaigns |
| `GET` | `/api/campaigns/:id` | Get campaign details |
| `POST` | `/api/campaigns` | Create campaign |
| `PATCH` | `/api/campaigns/:id` | Update campaign |
| `DELETE` | `/api/campaigns/:id` | Delete campaign |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analytics/overview` | Dashboard KPIs |
| `GET` | `/api/analytics/campaigns/:id` | Campaign stats |

### Webhooks (Public)
```bash
POST /api/webhooks/events
Content-Type: application/json

{
  "type": "click",  // click, conversion, impression, unsubscribe
  "campaignId": "abc123",
  "source": "stripe",
  "metadata": {}
}
```

## 🧪 Testing the Webhook

```bash
# Send a test event
curl -X POST http://localhost:3001/api/webhooks/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "conversion",
    "campaignId": "YOUR_CAMPAIGN_ID",
    "source": "test"
  }'
```

## 📦 Production Deployment

### Frontend (Vercel)
1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Backend (Railway/Render)
1. Push to GitHub
2. Create new service
3. Add environment variables (use inline credentials instead of file path)
4. Deploy

## 🔒 Security Considerations

- [ ] Add Firestore security rules
- [ ] Implement webhook signature verification
- [ ] Add rate limiting
- [ ] Enable HTTPS only in production

## 📈 Stretch Improvements

- [ ] Real email service (Resend) integration
- [ ] Charts with Recharts or Chart.js
- [ ] Real-time updates with Firestore listeners
- [ ] Unit and integration tests
- [ ] CI/CD pipeline with GitHub Actions

## 📄 License

MIT

---

Built as a portfolio project demonstrating full-stack development skills.

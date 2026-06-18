# Folio – Next-Generation Ebook Learning Platform

A secure, web-based ebook learning platform where students can access purchased or assigned EPUB books directly through the browser. Built as a full-stack monorepo.

---

## Tech Stack

### Frontend (Next.js 14)
| Technology | Purpose |
|-----------|---------|
| Next.js 14 + TypeScript | App Router, SSR, PWA |
| Tailwind CSS | Utility-first styling |
| Zustand | Auth & reader state |
| TanStack Query | Server state, caching |
| epub.js | In-browser EPUB renderer |
| react-hot-toast | Toast notifications |

### Backend (Node.js + Express)
| Technology | Purpose |
|-----------|---------|
| Express.js + TypeScript | REST API |
| MongoDB Atlas + Mongoose | Primary database |
| Redis | Session cache, rate limiting |
| BullMQ | EPUB processing, email queues |
| AWS S3 | Private EPUB storage |
| Razorpay / Stripe | Payment processing |
| JWT | Stateless authentication |

---

## Project Structure

```
folio-platform/
├── frontend/                     # Next.js 14 app
│   ├── app/
│   │   ├── auth/                 # Login, Register, Forgot Password
│   │   ├── library/              # Book grid, Bookmarks
│   │   ├── reader/[id]/          # EPUB reader
│   │   ├── subscription/         # Pricing & plan management
│   │   ├── profile/              # Student profile
│   │   ├── admin/                # Admin portal
│   │   │   ├── page.tsx          # Dashboard
│   │   │   ├── books/            # Book management + upload
│   │   │   ├── students/         # Student management + bulk upload
│   │   │   ├── subscriptions/    # Billing management
│   │   │   ├── analytics/        # Usage & revenue analytics
│   │   │   └── settings/         # Platform configuration
│   │   └── offline/              # PWA offline fallback
│   ├── components/
│   ├── lib/api.ts                # Axios client
│   ├── store/auth.ts             # Zustand auth store
│   ├── types/index.ts            # Shared TypeScript types
│   └── public/
│       ├── sw.js                 # Service worker (PWA)
│       └── manifest.json         # PWA manifest
│
└── backend/                      # Express + TypeScript API
    └── src/
        ├── index.ts              # Entry point
        ├── models/
        │   ├── User.ts
        │   ├── Book.ts
        │   ├── Reading.ts        # ReadingProgress, Bookmark, Highlight
        │   └── Subscription.ts   # UserEntitlement, Subscription, Payment
        ├── routes/
        │   ├── auth.ts           # Register, login, forgot password
        │   ├── books.ts          # CRUD + S3 upload
        │   ├── reader.ts         # Signed URL delivery + access enforcement
        │   ├── subscriptions.ts  # Razorpay/Stripe payment flows
        │   ├── students.ts       # Bookmarks, highlights
        │   ├── admin.ts          # Admin-only management APIs
        │   └── webhooks.ts       # Payment gateway webhooks
        ├── middleware/
        │   └── auth.ts           # JWT protect + requireAdmin
        └── utils/
            └── db.ts             # MongoDB connection
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- AWS S3 bucket (private)
- Razorpay or Stripe account
- Redis (local or cloud)

### 1. Clone and install

```bash
git clone <repo>
cd folio-platform

# Install frontend deps
cd frontend && npm install

# Install backend deps
cd ../backend && npm install
```

### 2. Configure environment

```bash
# Backend
cp backend/.env.example backend/.env
# Fill in: MONGODB_URI, JWT_SECRET, AWS_*, RAZORPAY_*, REDIS_URL

# Frontend
# Create frontend/.env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > frontend/.env.local
```

### 3. Run in development

```bash
# Terminal 1 – Backend
cd backend && npm run dev

# Terminal 2 – Frontend
cd frontend && npm run dev
```

The frontend runs at **http://localhost:3000** and the API at **http://localhost:5000**.

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Student registration |
| POST | `/api/auth/login` | JWT login |
| POST | `/api/auth/forgot-password` | Send reset email |
| GET | `/api/auth/me` | Current user |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | List all active books |
| GET | `/api/books/:id` | Book details |
| POST | `/api/books` | Upload book (Admin) |
| PATCH | `/api/books/:id` | Update book metadata (Admin) |

### Reader
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reader/:bookId/access` | Access check + signed URL |
| POST | `/api/reader/:bookId/progress` | Save reading progress |
| GET | `/api/reader/:bookId/progress` | Get reading progress |

### Subscriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subscriptions/me` | Current subscription |
| POST | `/api/subscriptions/create-order` | Initiate Razorpay order |
| POST | `/api/subscriptions/verify-payment` | Confirm subscription payment |
| POST | `/api/subscriptions/purchase-book` | One-time book purchase |

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students/bookmarks` | List bookmarks |
| POST | `/api/students/bookmarks` | Add bookmark |
| DELETE | `/api/students/bookmarks/:id` | Remove bookmark |
| GET | `/api/students/highlights` | List highlights |
| POST | `/api/students/highlights` | Add highlight |
| DELETE | `/api/students/highlights/:id` | Remove highlight |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard KPIs |
| GET | `/api/admin/students` | List students |
| PATCH | `/api/admin/students/:id/status` | Suspend/reactivate |
| POST | `/api/admin/students/:id/grant-access` | Manually grant book access |
| DELETE | `/api/admin/students/:id/revoke-access` | Revoke book access |
| GET | `/api/admin/subscriptions` | List all subscriptions |

### Webhooks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhooks/razorpay` | Razorpay events |
| POST | `/api/webhooks/stripe` | Stripe events |

---

## Key Design Decisions

### Access Enforcement (DRM)
Every book open request runs through `/api/reader/:bookId/access` which:
1. Verifies JWT authentication
2. Checks if student has an active subscription or individual entitlement
3. For free-preview books, tracks `pagesConsumed` vs `freePageCount`
4. Issues a **temporary signed S3 URL** (default 30 min) — never a direct link

### Free-Preview vs Fully Paid
- **Free-Preview**: Admin sets `freePageCount` (e.g. 20). Students read those pages freely, then hit a paywall.
- **Fully Paid**: Paywall is shown immediately before any page renders. No free pages at all.
- Both types are configurable per book from the admin portal.

### Security Layers
- Private S3 bucket — no public EPUB URLs ever
- Signed URLs expire automatically
- Dynamic watermark injected (student name, email, ID)
- Right-click, text selection, copy/paste disabled on reader
- Content blurs when tab loses focus
- Developer tools detection

### PWA / Offline
- Service worker caches authorized EPUB content
- Students can continue reading offline
- Reading progress queues and syncs when back online (Background Sync API)

---

## Environment Variables

See `backend/.env.example` for the full list with descriptions.

---

## License
Proprietary – Folio Learning Platform

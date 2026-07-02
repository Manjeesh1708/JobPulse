# JobPulse — Premium Job Application Tracker & Job Portal

A MERN-stack job portal with Clerk authentication, Stripe/Razorpay payments, application tracking, and recruiter tools.

## Features

- **Candidates:** Job search & filters, application timeline/kanban dashboard, resume upload, premium badge
- **Recruiters:** Post jobs, manage applicants, update application status, job posting credits
- **Payments:** Stripe (USD) and Razorpay (INR) for premium membership and credit packs

## Prerequisites

- Node.js 18+
- MongoDB Atlas (or local MongoDB)
- [Clerk](https://clerk.com) application (enable Google OAuth in Clerk dashboard)
- [Stripe](https://stripe.com) test keys
- [Razorpay](https://razorpay.com) test keys

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your keys
node seedJobs.js       # optional: seed sample jobs
npm run dev
```

Backend runs at `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # then fill in your keys
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Environment Variables

| Backend (`backend/.env`) | Frontend (`frontend/.env`) |
|--------------------------|----------------------------|
| `MONGODB_URI` | `VITE_CLERK_PUBLISHABLE_KEY` |
| `CLERK_SECRET_KEY` | `VITE_BACKEND_URL` |
| `STRIPE_SECRET_KEY` | `VITE_RAZORPAY_KEY_ID` |
| `RAZORPAY_KEY_ID` | |
| `RAZORPAY_KEY_SECRET` | |

## Manual Testing Checklist

1. Sign in with Clerk (Google) → profile syncs to MongoDB
2. Switch role (Candidate ↔ Recruiter) in navbar
3. Candidate: save resume URL or upload PDF → apply to a job
4. Recruiter: post a job → view applicants → update status
5. Pricing: test Stripe/Razorpay with sandbox credentials
6. Premium candidate: verify badge and analytics on dashboard

## Scripts

| Command | Location | Description |
|---------|----------|-------------|
| `npm run dev` | backend | Start API with nodemon |
| `npm run dev` | frontend | Start Vite dev server |
| `npm run build` | frontend | Production build |
| `node seedJobs.js` | backend | Seed sample job listings |

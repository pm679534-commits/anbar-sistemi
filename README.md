# StockFlow - Multi-Warehouse Inventory Management System

Production-ready, enterprise-grade inventory management system built with Next.js 14, Supabase, and Google Gemini AI.

## Features

### Core Functionality
- ✅ **Multi-warehouse management** - Unlimited warehouses with stock tracking per location
- ✅ **Complete CRUD operations** - Products, variants, categories, suppliers, warehouses, orders
- ✅ **Atomic stock operations** - Reservation, transfer, commit with PostgreSQL row locking
- ✅ **Order management** - Full order lifecycle from creation to fulfillment
- ✅ **Real-time analytics** - Dashboard with sales trends, stock levels, low-stock alerts

### Security (Production-Ready)
- ✅ **Row Level Security (RLS)** - All Supabase tables protected with role-based policies
- ✅ **Role-based access control** - Admin, Manager, Staff roles with granular permissions
- ✅ **Server-side validation** - Zod schema validation on all API routes
- ✅ **Rate limiting** - Auth and export endpoints protected
- ✅ **Audit logging** - All sensitive actions logged with IP/user agent
- ✅ **CSRF protection** - Secure HTTP headers and proper CORS configuration
- ✅ **No exposed secrets** - Service role key never sent to client

### AI-Powered Analytics
- ✅ **Sales trend analysis** - Google Gemini analyzes historical data
- ✅ **Reorder predictions** - AI predicts when to reorder before stockout
- ✅ **Auto product descriptions** - Generate descriptions from product attributes

### Export Functionality
- ✅ **Excel export (.xlsx)** - Multi-sheet workbooks with products, stock, and summary
- ✅ **1C XML export (CommerceML 2.x)** - Direct import to 1C:Enterprise
- ✅ **Filtering** - By status (all/in-stock/out-of-stock), warehouse, category
- ✅ **Rate limited** - 20 exports per hour per user

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend/Database**: Supabase (PostgreSQL, Auth, RLS, Storage)
- **AI**: Google Gemini API (gemini-1.5-pro)
- **Deployment**: Vercel (zero-config deployment)
- **UI Components**: Radix UI, Lucide React icons
- **Validation**: Zod
- **Charts**: Recharts
- **Export**: xlsx (Excel), custom XML generation (1C)

## Prerequisites

- Node.js 18+ and npm
- Supabase account (supabase.com)
- Google AI Studio API key (aistudio.google.com)
- Vercel account (optional, for deployment)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at supabase.com
2. Go to SQL Editor and run migrations in order:
   - supabase/migrations/001_initial_schema.sql
   - supabase/migrations/002_row_level_security.sql
   - supabase/migrations/003_seed_data.sql
3. Get credentials from Project Settings → API

### 3. Configure Environment

Copy .env.example to .env.local and fill in your credentials.

### 4. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

### 5. Create First Admin

1. Register at /auth/register
2. Verify email
3. In Supabase SQL Editor:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
```

## Deployment to Vercel

1. Push to GitHub
2. Import to Vercel
3. Set environment variables
4. Update Supabase Auth URLs with your Vercel domain

## User Roles

- **Staff**: View products, orders, profile
- **Manager**: All Staff + CRUD products/categories/suppliers, transfers, exports
- **Admin**: All Manager + manage users/warehouses, delete products

## Security Best Practices

✅ Row Level Security enabled on all tables
✅ Service role key never exposed to client
✅ Server-side auth validation on all API routes
✅ Input validation with Zod
✅ Rate limiting on sensitive endpoints
✅ Audit logs for all critical actions
✅ Secure HTTP headers configured

## Support

For issues or questions, contact the development team.

---

**Built with Next.js 14 and Supabase**

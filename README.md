# FlipPH 🇵🇭

### Reseller Management Platform for Filipino Facebook Marketplace Sellers

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?logo=vercel)](https://vercel.com/)

**FlipPH** is a reseller management platform designed specifically for Filipino Facebook Marketplace sellers. It aims to provide tools to manage inventory, organize listings, track customers, monitor sales, calculate profits, and manage business expenses in one place.

Built with the needs of Philippine resellers in mind, FlipPH uses Philippine Peso (₱), supports local payment methods, and accommodates common delivery services.

---

## 🚀 Live Application

**[Open FlipPH – Live Application](https://flipph.vercel.app/dashboard)**

Deployment platform: Vercel  
Application URL: https://flipph.vercel.app/dashboard

---

## 🎯 Project Objectives

FlipPH aims to help Filipino resellers:

- Organize and monitor product inventory.
- Manage Facebook Marketplace listings.
- Track potential buyers and customer inquiries.
- Record sales and transactions.
- Calculate actual net profit.
- Monitor business expenses.
- Analyze business performance.
- Manage their reselling operations efficiently.

---

## ✨ Planned Features

The following features describe the product scope. Availability depends on the current development stage.

### 1. Dashboard

- Total revenue and net profit.
- Inventory value.
- Active listings.
- Products sold.
- Pending orders.
- Sales and profit analytics.
- Recent transactions.

### 2. Inventory Management

- Add, edit, archive, and delete products.
- Upload product images.
- Track purchase and selling prices.
- Manage product quantities.
- Organize product categories.
- Track product conditions.
- Monitor inventory status.

### 3. Facebook Marketplace Listing Manager

- Create listing records.
- Generate product titles and descriptions.
- Save Facebook Marketplace URLs.
- Track listing statuses.
- Manage listing prices.
- Prepare copy-ready listing information.

> Facebook Marketplace publishing and inquiry integrations are not assumed. The initial workflow can use manual listing management and copy-ready content unless official Meta integration access becomes available.

### 4. Profit and Pricing Calculator

- Calculate gross profit.
- Calculate net profit.
- Calculate profit margins.
- Track transaction expenses.
- Calculate break-even selling prices.
- Estimate selling prices based on target profit.

### 5. Sales and Order Management

- Record product sales.
- Manage customer orders.
- Track negotiated prices.
- Record payment methods.
- Monitor transaction status.
- Track delivery expenses.
- Manage cancelled transactions and refunds.

### 6. Buyer and Customer Management

- Save customer information.
- Track inquiries.
- Monitor negotiations.
- Manage product reservations.
- View customer transaction histories.
- Identify repeat customers.

### 7. Philippine Payment and Delivery Tracking

**Payment methods:**

- GCash
- Maya
- Cash
- Bank transfer
- Cash on Delivery (COD)

**Delivery methods:**

- Lalamove
- J&T Express
- Flash Express
- Personal meetup
- Other couriers

These are intended as tracking options. Actual payment processing and courier integrations require separate official integrations.

### 8. Expense Management

- Track product acquisition costs.
- Record shipping expenses.
- Monitor packaging costs.
- Track advertising expenses.
- Manage operating expenses.
- Generate expense summaries.

### 9. Analytics and Reports

- Revenue reports.
- Profit reports.
- Expense breakdowns.
- Best-selling products.
- Most profitable products.
- Slow-moving inventory.
- Sales performance.

### 10. AI Reseller Assistant

Planned future capabilities:

- Product description generation.
- Pricing recommendations.
- Business performance insights.
- Inventory recommendations.
- Profitability analysis.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | User interface |
| TypeScript | Application development |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| Lucide React | Icons |
| Supabase | Backend services |
| PostgreSQL | Database |
| Supabase Auth | Authentication |
| Supabase Storage | Product image storage |
| GitHub | Version control |
| Vercel | Deployment and hosting |

---

## 🇵🇭 Philippine Localization

FlipPH is designed around Philippine reselling practices:

- Default currency: Philippine Peso (PHP / ₱).
- Default timezone: Asia/Manila.
- Local payment method tracking.
- Local courier options.
- Cash and meetup transactions.
- Negotiated selling prices.
- COD transaction tracking.

---

## 💻 Local Installation

### Prerequisites

- Node.js
- npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/flipph.git
```

### 2. Enter the project directory

```bash
cd flipph
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Get these values from your Supabase project settings.

**Security:** Never expose your Supabase secret or service-role key in frontend code. Do not commit `.env.local` to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Create a production build

```bash
npm run build
```

---

## ☁️ Deployment

FlipPH is deployed using Vercel.

### Deployment workflow

1. Push the project to GitHub.
2. Connect the GitHub repository to Vercel.
3. Import the project into Vercel.
4. Configure the Supabase environment variables in Vercel project settings.
5. Deploy the application.
6. Verify authentication, database operations, storage, and responsive behavior in production.

**Live application:** [https://flipph.vercel.app/dashboard](https://flipph.vercel.app/dashboard)  
**Hosting:** [Vercel](https://vercel.com/)  
**Backend:** [Supabase](https://supabase.com/)

---

## 🔐 Security Considerations

- Protect private application routes.
- Configure Supabase Row Level Security (RLS).
- Restrict users to their own authorized business data.
- Keep secret keys in server-side environment variables only.
- Validate user input.
- Apply appropriate database access controls.
- Restrict uploaded file types and sizes.

---

## 🗺️ Development Roadmap

| Phase | Development Goal |
|---|---|
| Phase 1 | Project foundation and authentication |
| Phase 2 | Dashboard and inventory management |
| Phase 3 | Profit calculator and financial system |
| Phase 4 | Sales and order management |
| Phase 5 | Facebook listings and buyer CRM |
| Phase 6 | Expenses and analytics |
| Phase 7 | Testing and production deployment |
| Phase 8 | AI features and advanced integrations |

---

## 📌 Project Status

**Active Development**

FlipPH is being developed incrementally, prioritizing the core needs of Filipino Facebook Marketplace resellers. Feature availability may change as development progresses.

---

## 👨‍💻 Project Information

- **Project:** FlipPH
- **Category:** Reseller Management Platform
- **Target market:** Philippines
- **Primary selling channel:** Facebook Marketplace
- **Deployment:** Vercel
- **Live application:** [flipph.vercel.app](https://flipph.vercel.app/dashboard)

---

## 📄 License

License and distribution terms to be determined.

# MSK Logistic Solution ERP

Enterprise Resource Planning (ERP) and Freight Billing System for **MSK Logistic Solution**.

## Overview
MSK Logistic Solution ERP is a modern logistics management and billing system designed for container freight operations, transport logistics, carting tracking, and statutory GST-compliant invoicing.

- **Production URL:** [https://msk-logisitics.vercel.app](https://msk-logisitics.vercel.app)
- **Official Office Address:**  
  `OFFICE NO-A-428, 4th FLOOR, BALAJI BHAWAN, PLOT NO-42A, SECTOR 11, CBD BELAPUR, NAVI MUMBAI 400 614.`
- **Statutory Credentials:**  
  - GSTIN: `27AXWPK4562G1ZX`  
  - PAN: `AXWPK4562G`  
  - TAN: `PNES72845D`

---

## Key Modules & Features

### 1. Invoicing & Billing Formats
The system supports four primary billing formats with dedicated A4 print views, vector PDF generation via PDFKit, and mobile QR code verification:
1. **Empty Container Bill:** Includes `From CFS` and `To CFS` fields, container movement particulars, and statutory GST calculation.
2. **Credit Note:** Dedicated credit adjustments with highlighted reason for credit and GST adjustment schedule.
3. **H&T Bill (Haulage & Transport):** Dual workflow offering:
   - **H&T Bill:** Official tax invoice (`MSK/HT/...`) with heading `H&T BILL`.
   - **Proforma H&T Bill:** Pre-tax commercial quotation (`MSK/PI/...`) with heading `PROFORMA H&T BILL`.
   - Complete container operational tracking: Empty In Date, Carting Date, Stuffing Date, Loaded Out Date, and inclusive (+1 day) ground rent calculations.
4. **Forwarding Bill:** Excel-aligned multi-container freight forwarding invoice.

### 2. Carting Details
- Data Entry Operator workflow for logging carting transactions.
- From Date and To Date filtering, search, pagination, and persistent PostgreSQL storage.

### 3. Authentication & RBAC
- Role-Based Access Control supporting Administrator, Account Manager, and Data Entry Operator.
- Secure bcrypt password hashing and JWT session tokens.

### 4. Technical Architecture
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons.
- **Backend API:** Node.js, Express, Prisma ORM, PDFKit, QRCode.
- **Database:** Neon Serverless PostgreSQL with connection pooling.
- **Hosting:** Vercel (Edge CDN + Node.js Serverless Functions).

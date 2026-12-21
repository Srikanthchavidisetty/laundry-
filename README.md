# FreshFold — Smart Laundry Management System

A React + Express + MySQL starter implementation with customer, shop-owner and administrator workflows. COD payments, fallback location/address entry, and in-app notifications are configured.

## Requirements
- Node.js 20 or newer
- MySQL 8.x
- VS Code (recommended)

## 1. Database
1. Start MySQL.
2. Open MySQL Workbench or the MySQL terminal.
3. Run the complete file `database/schema.sql`.

## 2. Backend configuration
In PowerShell:
```powershell
cd smart-laundry-management
Copy-Item backend/.env.example backend/.env
```
Open `backend/.env` and set `DB_PASSWORD` to your local MySQL password. Set a long random value for `JWT_SECRET`. Do not share your real password.

## 3. Install dependencies
Open a terminal in the project root:
```powershell
npm --prefix backend install
npm --prefix frontend install
```

## 4. Run the application
Terminal 1:
```powershell
cd backend
npm run dev
```
Terminal 2:
```powershell
cd frontend
npm run dev
```
Open http://localhost:5173. API health: http://localhost:5000/api/health

## 5. Create the administrator
1. Register normally in the UI using the email you want for the administrator.
2. In MySQL Workbench, run `database/seed-admin.sql` after replacing `admin@example.com` with that exact email.
3. Sign out and sign back in. The account will have administrator access.

## Included workflows
- Customer/owner/staff/delivery registration and sign-in (admin is assigned manually for initial setup).
- Approved shop discovery and service listing API.
- Shop owners can capture or update coordinates and open their shop location in Google Maps.
- Delivery accounts can view active bookings and open pickup, shop and customer return routes in Google Maps.
- Owner shop application and service creation API.
- Customer booking with a unique digital token, estimated price, pickup date/time, COD and in-app notification.
- Customer order history; owner booking status updates.
- Admin overview, pending shop approvals and user list API.

## Important implementation notes
- Shops require administrator approval before they appear in public discovery or can receive bookings.
- A shop owner must create a shop and an administrator must approve it before services can be added/used. The service-creation API is available at `POST /api/owner/services` (Bearer token; JSON fields: `name`, `description`, `price_per_kg`, `estimated_hours`).
- Delivery accounts can see active bookings, but bookings are not assigned to an individual driver. Google Maps routes open in Maps URLs and do not need a Maps API key. Online payment gateways are intentionally not connected.
- Change default secrets before deployment. Use HTTPS, backups, migrations, audit logging and stronger operational controls before production use.

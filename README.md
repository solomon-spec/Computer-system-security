# Secure Payment Platform

A simulated online payment platform demonstrating advanced security principles including RBAC, MAC, RuBAC, Audit Logging, and more.

## Features
- **Authentication**: JWT, Secure Password Hashing (Bcrypt).
- **RBAC**: Roles for Admin, Bank Staff, Auditor, User.
- **RuBAC**: Large transactions (> 10,000 ETB) require approval.
- **Audit Logging**: Immutable logs with hash chaining.
- **MAC**: Data classification labels.
- **Frontend**: Modern React with Glassmorphism UI.

## Setup

### Prerequisites
- Node.js
- MongoDB (Running locally on default port 27017)

### 1. Backend Setup
```bash
cd server
npm install
npm run dev
```
Server runs on http://localhost:5050

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Client runs on http://localhost:5173

## Default Credentials
Register a new account. The first account is not auto-admin, so you may need to manually update the role or registration logic if you want an Admin immediately.
*Tip: You can use a tool like Compass or the mongo CLI to update the first user's role to 'Admin' manually for testing.*

## Roles & Capabilities
- **User**: Send/Receive payments, View own history.
- **Bank Staff**: Approve pending high-value transactions.
- **Auditor**: View all audit logs (Read-only).
- **Admin**: Manage users, Assign roles, View all logs.

## Access Control Models

### 1. Mandatory Access Control (MAC)
-   **Security Levels**: Data is classified as **Public**, **Internal**, or **Confidential**.
-   **Enforcement**: Users have a `securityLabel`. A user with "Public" clearance cannot view "Confidential" Audit Logs.
-   **Test**: Log in as Admin, set a user's Security Label to "Public". Then, as that user, try to view Audit Logs. Confidential logs will be hidden.

### 2. Discretionary Access Control (DAC)
-   **Owner's Discretion**: Users can choose to share their private transaction records with other users.
-   **Test**: Go to **History**, find a transaction, click **Share**, and enter another User's ID. That user can now view the transaction in their history.

### 3. Role-Based Access Control (RBAC)
-   **Role Assignment**: Roles (Admin, Bank Staff, Auditor, User) define what actions a user can take.
-   **Role Requests**: Users can request a role change via the **Request Role** page. Admins approve/reject these in the **Admin Panel**.

### 4. Rule-Based Access Control (RuBAC)
-   **Time-Based**: Transaction approvals (by Bank Staff) are **strictly limited to 9:00 AM - 5:00 PM**.
-   **Test**: Attempt to approve a pending transaction outside these hours. It will be rejected by the system.

### 5. Attribute-Based Access Control (ABAC)
-   **Department-Based**: Only users in the **Finance** department can approve transactions.
-   **Test**: Assign a Bank Staff user to the "IT" department (via Admin Panel). They will be blocked from approving transactions. Move them to "Finance" to allow access.

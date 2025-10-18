# ETSK Stock Management System

This is a full-stack web application for managing school stock for Ecole Technique Saint Kizito Musha (ETSK).

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [API Documentation](#api-documentation)
- [Acceptance Criteria & Testing](#acceptance-criteria--testing)
- [Commit Plan](#commit-plan)

## Features

- User authentication with JWT and role-based access control (Worker, Director, Logistician, Admin).
- Workers can request stock items.
- Directors can approve or decline requests.
- Logisticians can issue approved items and mark them as returned.
- Real-time stock level tracking.
- History and audit trail for all major actions.
- Dashboard with key statistics and visualizations.

## Technology Stack

- **Frontend:** React, Vanilla CSS
- **Backend:** Node.js, Express
- **Database:** MySQL

## Project Structure

The project is a monorepo with two main folders:

- `/backend`: The Node.js and Express API.
- `/frontend`: The React user interface.
- `/db`: Contains the SQL schema and seed data.

## Prerequisites

- **XAMPP:** For Apache and MySQL. Make sure the MySQL service is running.
- **Node.js:** Version 16.x or higher.
- **npm:** Should be included with Node.js.

## Database Setup

1.  **Start MySQL:** Open XAMPP and start the MySQL module.
2.  **Open phpMyAdmin:** Navigate to `http://localhost/phpmyadmin` in your browser.
3.  **Create Database:**
    - Click on the **Databases** tab.
    - In the "Create database" field, enter `ishuri_stock`.
    - Select `utf8mb4_unicode_ci` as the collation and click **Create**.
4.  **Import Schema:**
    - Select the `ishuri_stock` database from the left-hand menu.
    - Click on the **Import** tab.
    - Click "Choose File" and select the `db/schema.sql` file from this project.
    - Click **Go** at the bottom of the page. The tables and seed data will be created.

## Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Create a .env file from the example
# On Windows:
copy .env.example .env
# On macOS/Linux:
# cp .env.example .env

# Open the .env file and configure your database settings.
# The default XAMPP password for root is usually empty.
# Make sure to set a secure JWT_SECRET.

# Start the development server
npm run dev
```

The backend API will be running on `http://localhost:5000`.

## Frontend Setup

```bash
# Navigate to the frontend directory in a new terminal
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The React application will open automatically in your browser at `http://localhost:3000`.

### Sample Login Credentials

You can use the following credentials seeded in the database:

- **Worker:** `worker1@etsk.ac.rw` / `password123`
- **Director:** `director1@etsk.ac.rw` / `password123`
- **Logistician:** `logistic1@etsk.ac.rw` / `password123`
- **Admin:** `admin1@etsk.ac.rw` / `password123`

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Auth

- **`POST /auth/login`**: Authenticate a user.
  - **Body:** `{ "email": "user@example.com", "password": "yourpassword" }`
  - **Response:** `{ "token": "...", "user": { ... } }`

### Items

- **`GET /items`**: Get a list of all stock items.
- **`POST /items`**: Create a new item (Admin/Logistician only).

### Requests

- **`POST /requests`**: Create a new stock request (Worker only).
  - **Body:** 
    ```json
    {
      "request_note": "For classroom presentation",
      "expected_return_date": "2025-12-25",
      "items": [
        { "item_id": 2, "quantity": 1 },
        { "item_id": 4, "quantity": 5 }
      ]
    }
    ```
- **`GET /requests`**: Get a list of requests. Results are filtered based on user role.
- **`PUT /requests/:id/approve`**: Approve a request (Director only).
- **`PUT /requests/:id/decline`**: Decline a request (Director only).
- **`PUT /requests/:id/issue`**: Mark items as issued (Logistician only).
- **`PUT /requests/:id/return`**: Mark items as returned (Logistician only).

---

## Acceptance Criteria & Testing

### Test Case 1: Full Request Lifecycle

1.  **Login as Worker:** Use `worker1@etsk.ac.rw`.
2.  **Create Request:** Navigate to "New Request", add 2 "Blue Pen"s and 1 "Projector", and submit.
3.  **Login as Director:** Use `director1@etsk.ac.rw`.
4.  **Approve Request:** Find the pending request on the "Requests" page and approve it.
5.  **Check Stock (Before Issue):** As Logistician, check the available quantity of pens and projectors.
6.  **Login as Logistician:** Use `logistic1@etsk.ac.rw`.
7.  **Issue Items:** Find the approved request and mark the items as issued.
8.  **Verify Stock Decrease:** Check the stock page again. The available quantity for pens and projectors should be lower.
9.  **Return Items:** Find the issued request and mark the items as returned.
10. **Verify Stock Increase:** Check the stock page again. The available quantities should be restored.

### Curl Command Examples

1.  **Login and get a token:**
    ```bash
    curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"email": "director1@etsk.ac.rw", "password": "password123"}'
    ```

2.  **Get all items (using the token from login):**
    ```bash
    TOKEN="your_jwt_token_here"
    curl -H "Authorization: Bearer $TOKEN" http://localhost:5000/api/items
    ```

---

## Commit Plan

1.  **init: Project skeleton and backend setup**
    - Create backend `package.json`, Express server, and folder structure.
2.  **feat(db): Define database schema and seed data**
    - Create `schema.sql` with all tables, relationships, and initial seed data.
3.  **feat(auth): Implement user authentication**
    - Add login route, JWT generation, and auth middleware.
4.  **feat(users): Implement user management API**
    - Add CRUD endpoints for users, protected for admin role.
5.  **feat(items): Implement stock items API**
    - Add CRUD endpoints for managing inventory items.
6.  **feat(requests): Implement core request workflow API**
    - Add endpoints for creating, approving, declining, issuing, and returning requests with correct business logic and transactions.
7.  **chore(frontend): Scaffold React application and styles**
    - Create frontend `package.json`, folder structure, and base CSS style files.
8.  **feat(frontend): Implement layout and login page**
    - Create Sidebar, Topbar, and a functional Login page with API connection.
9.  **feat(frontend): Build stock and request list pages**
    - Create pages to display stock items and requests fetched from the backend.
10. **feat(frontend): Implement dashboard and user pages**
    - Create placeholder pages for the Dashboard and User Management sections.
11. **docs: Create README and project documentation**
    - Write setup instructions, API docs, and test cases.
12. **fix: Final adjustments and cleanup**
    - Review code, fix minor bugs, and ensure consistency.

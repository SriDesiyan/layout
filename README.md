# LayoutSync: Real-Time Intelligent Workflow Orchestrator for Analog IC Layout

## Team Details

**Team Name:** TEAM AVERIX
**Team Lead:** SRI DESIYAN V
**Team Members:**

* SRI HARI HARAN MUTHUSANGAIAH
* RISHIKESH E

**Institution:** Chennai Institute of Technology
**Department:** II Year – Artificial Intelligence & Data Science (AIDS)

---

## Problem Statement

Analog IC layout workflows are traditionally managed using Excel sheets and email communication, leading to poor visibility, resource conflicts, delayed approvals, and inefficient task tracking.

Analog layout engineers must move layout blocks through multiple verification stages such as DRC, LVS, and Review. However, the absence of a centralized workflow management system causes communication gaps, effort estimation issues, and delays in project completion.

LayoutSync solves this problem by replacing outdated manual processes with a centralized, real-time workflow automation platform.

---

## Project Overview

LayoutSync is a real-time MERN stack web application designed to automate and manage Analog IC Layout workflows.

The platform enables:

* Block creation and management
* Smart effort estimation
* Conflict-free engineer assignment
* Real-time workflow tracking
* Approval and rejection handling
* Dashboard monitoring and analytics

The system provides role-based access for Managers and Engineers and enables seamless collaboration using real-time updates.

---

## Application Flow

```text
Login (Google OAuth 2.0)
        ↓
Dashboard Access
        ↓
Block Creation by Manager
        ↓
Effort Estimation
        ↓
Engineer Assignment
        ↓
Workflow Progression
(Not Started → In Progress → DRC → LVS → Review → Completed)
        ↓
Manager Approval / Rejection
        ↓
Real-Time Dashboard Updates
```

---

## Core Features Implemented

### 1. Block Definition

Managers can create analog layout blocks with:

* Block name
* Type
* Description
* Technology node
* Estimated area
* Status

### 2. Effort Estimation

The system estimates effort using:

**Effort = Base Hours × Complexity Factor**

Complexity levels:

* Simple
* Medium
* Complex
* Critical

Managers can override estimates when required.

### 3. Resource Assignment

* Assign engineers to blocks
* Prevent workload conflicts
* Maintain assignment history

### 4. Workflow Tracking

Supports full workflow pipeline:

**Not Started → In Progress → DRC → LVS → Review → Completed**

* Real-time status tracking
* Timestamp logging
* Workflow visibility

### 5. Approval System

* Engineers submit blocks for review
* Managers approve or reject tasks
* Rejected tasks return to In Progress with comments

### 6. Dashboard

**Manager Dashboard:**

* Total blocks
* Stage-wise tracking
* Pending approvals
* Estimated vs actual effort

**Engineer Dashboard:**

* Assigned tasks
* Workflow status
* Rejection feedback

---

## Additional Add-ons

* Real-time updates using Socket.io
* Workload balancing
* Audit logs with timestamps
* Real-time notifications
* Improved workflow visibility

---

## Technology Stack Used

### MERN Stack

* **MongoDB** – Database management
* **Express.js** – Backend framework and APIs
* **React.js (v18)** – Frontend UI development
* **Node.js (v20)** – Server runtime

### Additional Libraries & Tools

* **Google OAuth 2.0** – Authentication
* **Socket.io** – Real-time communication
* **Mongoose** – MongoDB modeling
* **Axios / Fetch API** – API communication
* **JWT / Sessions** – Session management

---

## UI Screenshots

Add screenshots of the following pages:

1. Login Page
2. Dashboard
3. Block Definition Page
4. Workflow Board / Kanban View
5. Approval System Screen
6. Engineer Dashboard
7. Add-ons / Analytics Screen

---

## Project Structure

```text
TEAMAVERIX_EPIC/
│── client/
│   ├── src/
│   ├── components/
│   ├── pages/
│
│── server/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── middleware/
│
│── .env.example
│── package.json
│── README.md
```

---

## Setup Instructions

### Step 1: Clone Repository

```bash
git clone <repository-url>
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file using `.env.example`

### Step 4: Run Backend

```bash
npm start
```

### Step 5: Run Frontend

```bash
npm run dev
```

---

## Environment Variables (.env.example)

```env
MONGO_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
SESSION_SECRET=
PORT=
```

**Note:** Do not upload real credentials to GitHub.

---

## Known Issues / Limitations

* Advanced predictive scheduling can be further improved.
* Large-scale workflow optimization is under development.
* Notification system can be expanded in future versions.

---

## Future Enhancements

* AI-based effort prediction
* Smart workload optimization
* Advanced analytics dashboard
* Mobile responsive version
* Email and push notifications

---

## Conclusion

LayoutSync transforms traditional analog layout workflow management from manual spreadsheets and emails into a centralized, intelligent, and real-time collaborative platform.

By improving visibility, automation, and coordination, the platform helps analog layout teams work more efficiently and complete projects faster.

---

## License

This project was developed for **EPIC Build-A-Thon 2026** by **TEAM AVERIX**.

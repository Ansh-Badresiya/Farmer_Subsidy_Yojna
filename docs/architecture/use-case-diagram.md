# Use Case Diagram

## Purpose

Answers: **Who can do what in FarmIntel?**

Three roles exist — Farmer, Officer, and Admin — each with a distinct set of implemented capabilities.

## Diagram

```mermaid
flowchart TB
    subgraph AUTH ["Authentication  (all roles)"]
        UC_Register["Register Account"]
        UC_Login["Login"]
        UC_Password["Change Password"]
    end

    subgraph FARMER ["Farmer Operations"]
        UC_Profile["Manage Profile & Farm"]
        UC_Subsidies["Browse Available Subsidies"]
        UC_Apply["Apply for a Subsidy"]
        UC_Track["Track My Applications"]
        UC_Recommend["Get Crop Recommendations"]
    end

    subgraph OFFICER ["Officer Operations"]
        UC_Queue["View Application Queue"]
        UC_Review["Review Application Detail"]
        UC_Decide["Approve / Reject / Request Info"]
    end

    subgraph ADMIN ["Administration"]
        UC_Users["Manage Users & Roles"]
        UC_Schemes["Manage Subsidy Schemes"]
        UC_Rules["Manage Eligibility Rules"]
    end

    Farmer(["Farmer"])
    Officer(["Officer"])
    Admin(["Admin"])

    Farmer --- AUTH
    Farmer --- FARMER

    Officer --- AUTH
    Officer --- OFFICER

    Admin --- AUTH
    Admin --- ADMIN
    Admin --- OFFICER
```

## How to Read This Diagram

Each role (Farmer, Officer, Admin) is connected to the functional groups they can access. All roles share the **Authentication** group. Admin can also access **Officer Operations** because the `PrivateRoute` allows both `officer` and `admin` roles on officer pages.

## Actors

| Actor | Role in System |
|---|---|
| **Farmer** | Primary end-user — manages their farm data, applies for government subsidies, and receives AI-powered crop recommendations. |
| **Officer** | Reviews the queue of pending subsidy applications and records approval/rejection decisions. |
| **Admin** | Configures the platform — creates subsidy schemes, defines eligibility rules, and manages user accounts. |

## Source Evidence

- `frontend/src/App.jsx` — `PrivateRoute` with `allowedRoles` for all routes
- `backend/app/models/user.py` — `UserRole` enum: `farmer`, `officer`, `admin`
- `backend/app/api/v1/endpoints/admin.py`, `officer.py`, `farmer.py`
- `frontend/src/pages/` — confirmed page modules per role

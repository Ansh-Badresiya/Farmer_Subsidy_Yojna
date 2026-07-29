# Component Diagram

## Purpose

Answers: **What are the internal logical components of the FarmIntel backend and how are they layered?**

This diagram shows the internal structure of the FastAPI application: how frontend modules call API routes, how routes delegate to services, and how services use the ORM layer.

## Diagram

```mermaid
flowchart TB
    subgraph FE ["Frontend (React SPA)"]
        direction LR
        FE_Auth["Auth<br/>(Login / Register)"]
        FE_Farmer["Farmer<br/>Dashboard"]
        FE_Rec["Crop<br/>Recommendation"]
        FE_Officer["Officer<br/>Dashboard"]
        FE_Admin["Admin<br/>Dashboard"]
    end

    subgraph Routes ["API Routes  /api/v1  (FastAPI Endpoints)"]
        direction LR
        R_Auth["/auth"]
        R_Farmer["/farmer"]
        R_Officer["/officer"]
        R_Admin["/admin"]
    end

    subgraph Services ["Business Services  (app/services/)"]
        direction LR
        S_Auth["Auth Service"]
        S_Farmer["Farmer Service"]
        S_App["Application Service"]
        S_Admin["Admin Service"]
        S_ML["ML Service"]
    end

    subgraph Data ["Data Access  (SQLAlchemy ORM)"]
        ORM["ORM Models"]
        DB[("PostgreSQL")]
    end

    FE_Auth -->|"POST"| R_Auth
    FE_Farmer -->|"GET/POST"| R_Farmer
    FE_Rec -->|"POST"| R_Farmer
    FE_Officer -->|"GET/POST"| R_Officer
    FE_Admin -->|"GET/POST"| R_Admin

    R_Auth --> S_Auth
    R_Farmer --> S_Farmer
    R_Farmer --> S_App
    R_Farmer --> S_ML
    R_Officer --> S_App
    R_Admin --> S_Admin

    S_Auth --> ORM
    S_Farmer --> ORM
    S_App --> ORM
    S_Admin --> ORM
    ORM --> DB
```

## How to Read This Diagram

The diagram has four horizontal layers flowing top-to-bottom:

1. **Frontend** — role-scoped React modules make HTTP calls.
2. **API Routes** — FastAPI routers receive requests, validate JWT, check roles, and delegate.
3. **Business Services** — Python classes that encapsulate all business logic (eligibility checks, notifications, ML orchestration).
4. **Data Access** — SQLAlchemy ORM translates Python objects to SQL; all state lives in PostgreSQL.

Note that `S_ML` (ML Service) does **not** touch the ORM — it loads `.pkl` model files from disk directly.

## Source Evidence

- `backend/app/api/v1/api.py` — router registration
- `backend/app/api/v1/endpoints/` — all endpoint files
- `backend/app/services/` — all service classes
- `frontend/src/App.jsx` — frontend routing

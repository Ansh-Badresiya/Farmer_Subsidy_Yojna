# System Architecture

## Purpose

Answers: **What are the main components of FarmIntel and how do they communicate?**

This is the highest-level technical view of the platform: a browser-based frontend, a single FastAPI backend (modular monolith), in-process ML inference, and a PostgreSQL database.

## Diagram

```mermaid
flowchart TB
    subgraph Actors ["Actors"]
        Farmer["Farmer"]
        AdminOfficer["Admin / Officer"]
    end

    subgraph FE ["Frontend  —  React SPA (Vite + TailwindCSS)"]
        UI["Browser UI"]
    end

    subgraph BE ["Backend  —  FastAPI Modular Monolith"]
        Router["API Router  /api/v1"]
        Auth["Auth Service<br/>(JWT + bcrypt)"]
        Services["Core Services<br/>(Farmer, Application, Admin)"]
        MLService["ML Service<br/>(in-process inference)"]
        ORM["SQLAlchemy ORM"]
    end

    subgraph ML ["ML Artifacts  (ml-models-v2/)"]
        XGB["XGBoost<br/>Crop Categories"]
        RF["Random Forest<br/>Yield Prediction"]
        CSV["Historical Dataset<br/>crop_train.csv"]
    end

    subgraph DB ["Persistence"]
        Postgres[("PostgreSQL")]
    end

    Farmer -->|"HTTPS"| UI
    AdminOfficer -->|"HTTPS"| UI

    UI -->|"REST / JSON  +  JWT Bearer"| Router

    Router --> Auth
    Router --> Services
    Router --> MLService

    Auth --> ORM
    Services --> ORM
    ORM -->|"SQL"| Postgres

    MLService -.->|"lazy-load"| XGB
    MLService -.->|"lazy-load"| RF
    MLService -.->|"query"| CSV
```

## How to Read This Diagram

- **Solid arrows** are synchronous REST or SQL calls made during every request.
- **Dashed arrows** represent lazy artifact loading — models are loaded from disk once per process lifetime, not on every request.
- The entire backend (Router, Auth, Services, ML Service, ORM) runs inside **one FastAPI process**. There are no microservices.
- PostgreSQL is the single database. pgAdmin is a local development tool and is not shown here.

## Source Evidence

- `backend/app/main.py` — FastAPI app creation and CORS
- `backend/app/api/v1/api.py` — router registration
- `backend/app/services/ml_service.py` — in-process ML, `_ArtifactStore` singleton
- `backend/app/api/v1/endpoints/auth.py` — JWT auth
- `.env.example` — DATABASE_URL, SECRET_KEY, ALGORITHM

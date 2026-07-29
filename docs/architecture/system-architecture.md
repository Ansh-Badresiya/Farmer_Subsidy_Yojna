# System Architecture

## Purpose
This diagram provides a high-level overview of the FarmIntel platform, showing the major actors, the frontend Single Page Application, the Modular Monolith backend, the integrated ML inference pipeline, and the persistence layer.

## Diagram

```mermaid
flowchart TB
    %% Actors
    Farmer(("🧑‍🌾 Farmer"))
    Admin(("👨‍💼 Admin/Officer"))

    %% Frontend App
    subgraph Frontend ["Frontend (React SPA)"]
        UI["User Interface\n(Vite + TailwindCSS)"]
    end

    %% Backend API
    subgraph Backend ["Backend (FastAPI Modular Monolith)"]
        API_Router["REST API Router\n(/api/v1)"]
        
        subgraph Logic ["Business Services"]
            Auth["Auth Service"]
            Farmer_Admin["User/Core Services"]
            ML_Service["ML Service\n(In-Process)"]
        end
        
        ORM["SQLAlchemy ORM"]
    end

    %% ML Models
    subgraph ML_Layer ["Local ML Artifacts"]
        XGB["XGBoost\n(Crop Categories)"]
        History["Historical Dataset\n(Top Crops)"]
        RF["Random Forest\n(Yield Prediction)"]
    end

    %% Database
    subgraph Infrastructure ["Infrastructure (Docker / Persistence)"]
        DB[("PostgreSQL")]
        pgAdmin["pgAdmin 4"]
    end

    %% Relationships
    Farmer -->|HTTPS| UI
    Admin -->|HTTPS| UI
    
    UI -->|REST / JSON\n(JWT Bearer)| API_Router
    
    API_Router --> Auth
    API_Router --> Farmer_Admin
    API_Router --> ML_Service
    
    ML_Service -.->|Loads/Executes| XGB
    ML_Service -.->|Queries| History
    ML_Service -.->|Loads/Executes| RF
    
    Auth --> ORM
    Farmer_Admin --> ORM
    
    ORM -->|SQL| DB
    pgAdmin -.->|Manages| DB
    
    %% Styling
    classDef actor fill:#f9f9f9,stroke:#333,stroke-width:2px;
    classDef frontend fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef backend fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef ml fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef db fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;
    
    class Farmer,Admin actor;
    class UI,Frontend frontend;
    class API_Router,Auth,Farmer_Admin,ML_Service,ORM,Backend backend;
    class XGB,RF,History,ML_Layer ml;
    class DB,pgAdmin,Infrastructure db;
```

## Components / Participants
*   **Farmer / Admin / Officer**: The human actors interacting with the system.
*   **Frontend (React SPA)**: A browser-based interface built with React, Vite, and TailwindCSS.
*   **Backend (FastAPI)**: A modular monolith application that exposes REST endpoints, orchestrates business logic via service classes, and runs ML inference in-process.
*   **SQLAlchemy ORM**: The Data Access layer translating Python objects to SQL queries.
*   **PostgreSQL**: The relational database persisting users, schemes, applications, and logs.
*   **Local ML Artifacts**: Pre-trained models (`.pkl`) and datasets loaded dynamically by the `MLService`.

## Flow (High-Level)
1.  Actors use the **React UI** to initiate actions.
2.  The UI makes HTTP POST/GET requests to the **FastAPI Router**, attaching JWT Bearer tokens for authenticated endpoints.
3.  The Router delegates to the appropriate **Business Service** (e.g., `ML_Service` for recommendations, `Auth` for login).
4.  Data is fetched/written through **SQLAlchemy ORM** to **PostgreSQL**.
5.  If ML inference is requested, `ML_Service` directly loads and runs the local **XGBoost** and **Random Forest** artifacts.
6.  The backend returns JSON responses back to the frontend.

## Key Design Decisions
*   **Modular Monolith**: Internal boundaries exist (routers, services), but all logic executes within a single FastAPI process.
*   **In-Process ML**: Instead of a separate Python microservice, the FastAPI backend uses `joblib` and lazy-loading to run ML models locally, reducing network latency.
*   **JWT Authentication**: Stateless authentication utilizing Bearer tokens reduces database overhead for session checking.

## Source Evidence
*   `frontend/package.json`
*   `backend/app/main.py`
*   `backend/app/api/v1/api.py`
*   `backend/app/services/ml_service.py`
*   `docker-compose.yml`

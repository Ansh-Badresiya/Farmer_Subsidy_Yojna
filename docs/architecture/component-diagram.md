# Component Diagram

## Purpose
This diagram drills down into the internal logical structure of the FarmIntel Monolith, illustrating how the frontend modules interact with backend API routes, and how those routes delegate to business services and the ORM layer.

## Diagram

```mermaid
flowchart TB
    %% Frontend Modules
    subgraph Frontend ["Frontend (React SPA)"]
        direction TB
        Auth_UI["Auth Module\n(Login/Register)"]
        Farmer_UI["Farmer Dashboard\n(Profile, Subsidies)"]
        Officer_UI["Officer Dashboard\n(Queue Review)"]
        Admin_UI["Admin Dashboard\n(Users, Schemes)"]
        Rec_UI["Smart Crop\nRecommendation"]
    end

    %% Backend Router Layer
    subgraph API_Layer ["API Router Layer (FastAPI)"]
        direction TB
        Auth_Route["/api/v1/auth"]
        Farmer_Route["/api/v1/farmer"]
        Officer_Route["/api/v1/officer"]
        Admin_Route["/api/v1/admin"]
    end

    %% Backend Service Layer
    subgraph Service_Layer ["Business Services (app.services)"]
        direction TB
        Auth_Service["Auth Service"]
        Farmer_Service["Farmer Service"]
        Application_Service["Application Service"]
        Admin_Service["Admin Service"]
        ML_Service["ML Service"]
    end

    %% ORM Layer
    subgraph Data_Layer ["Data Access"]
        ORM["SQLAlchemy ORM Models\n(User, Scheme, Application)"]
    end

    %% Connect Frontend to Routers
    Auth_UI -->|POST| Auth_Route
    Farmer_UI -->|GET/POST| Farmer_Route
    Rec_UI -->|POST| Farmer_Route
    Officer_UI -->|GET/POST| Officer_Route
    Admin_UI -->|GET/POST| Admin_Route

    %% Connect Routers to Services
    Auth_Route --> Auth_Service
    Farmer_Route --> Farmer_Service
    Farmer_Route --> Application_Service
    Farmer_Route --> ML_Service
    Officer_Route --> Application_Service
    Admin_Route --> Admin_Service

    %% Connect Services to ORM
    Auth_Service --> ORM
    Farmer_Service --> ORM
    Application_Service --> ORM
    Admin_Service --> ORM

    classDef ui fill:#e1f5fe,stroke:#0288d1,stroke-width:1px;
    classDef router fill:#fff3e0,stroke:#f57c00,stroke-width:1px;
    classDef service fill:#e8f5e9,stroke:#388e3c,stroke-width:1px;
    classDef data fill:#f3e5f5,stroke:#7b1fa2,stroke-width:1px;

    class Auth_UI,Farmer_UI,Officer_UI,Admin_UI,Rec_UI ui;
    class Auth_Route,Farmer_Route,Officer_Route,Admin_Route router;
    class Auth_Service,Farmer_Service,Application_Service,Admin_Service,ML_Service service;
    class ORM data;
```

## Components / Participants
*   **Frontend Modules**: Logical groupings of React components corresponding to user roles (Farmer, Officer, Admin) and features (Auth, Recommendations).
*   **API Router Layer**: FastAPI routers (e.g., `app/api/v1/endpoints/farmer.py`) responsible for receiving HTTP requests, validating Pydantic schemas, and enforcing Role-Based Access Control (RBAC).
*   **Business Services**: Python classes (e.g., `FarmerService`, `MLService`) in `app/services/` that encapsulate core business logic independently of HTTP concerns.
*   **Data Access Layer**: SQLAlchemy Models (e.g., `User`, `SubsidyApplication`) that map directly to PostgreSQL tables.

## Flow
1.  A specific frontend module (e.g., `Admin_UI`) makes a request to its corresponding backend router (`/api/v1/admin`).
2.  The router validates the JWT and permissions, then delegates to the appropriate service (`Admin_Service`).
3.  The service performs the business logic (e.g., creating a new Subsidy Scheme) and utilizes the `SQLAlchemy ORM` to persist changes.

## Key Design Decisions
*   **Separation of Concerns**: The FastAPI application is strictly divided into Routers (HTTP logic) and Services (Business logic). This allows services to be easily tested or reused.
*   **No Explicit Repository Pattern Layer**: The application uses SQLAlchemy ORM directly within the Service layer, avoiding the overhead of an explicit Controller -> Service -> Repository boilerplate, which fits well with SQLAlchemy's `Session` mechanics.

## Source Evidence
*   `frontend/src/App.jsx`
*   `backend/app/api/v1/api.py`
*   `backend/app/api/v1/endpoints/*.py`
*   `backend/app/services/*.py`
*   `backend/app/models/*.py`

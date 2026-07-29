# Subsidy Application Flow

## Purpose
This sequence diagram maps the process of a Farmer submitting an application for a government subsidy, including the automated eligibility checks that occur prior to persistence.

## Diagram

```mermaid
sequenceDiagram
    actor Farmer
    participant React as Frontend
    participant Router as FastAPI (/farmer)
    participant Engine as EligibilityEngine
    participant Repo as ApplicationRepository
    participant DB as PostgreSQL

    Farmer->>React: Fills application form & clicks Submit
    React->>Router: POST /api/v1/farmer/schemes/{id}/apply
    
    Router->>DB: Fetch Scheme & Farmer Data
    DB-->>Router: Scheme Rules & Profile Data
    
    Router->>Engine: evaluate_scheme_with_reasons(scheme, farmer, farm)
    
    loop For each Rule in Scheme
        Engine->>Engine: evaluate_rule (JSON logic parsing)
    end
    
    Engine-->>Router: is_eligible (Boolean) + reasons
    
    alt is_eligible == False
        Router-->>React: 400 Bad Request (Ineligible + Reasons)
        React-->>Farmer: Show eligibility failure reasons
    else is_eligible == True
        Router->>Repo: create_application(farmer_id, scheme_id)
        Repo->>DB: INSERT INTO subsidy_applications (status: 'pending')
        DB-->>Repo: Saved Application Record
        Repo-->>Router: Application Object
        Router-->>React: 201 Created
        React-->>Farmer: Redirect to Application Tracking
    end
```

## Flow Description
1.  **Submission**: The farmer applies for a specific subsidy scheme via the frontend.
2.  **Data Hydration**: The backend retrieves the farmer's full profile (including farm data) and the scheme's requirements from the database.
3.  **Eligibility Engine Evaluation**: The `EligibilityEngine` parses the JSON-based rule logic (e.g., `land_area <= 5.0`) stored in the scheme and evaluates it dynamically against the farmer's data.
4.  **Rejection Path**: If any rule fails, the backend immediately returns a `400 Bad Request` containing the human-readable reasons (e.g., "Requires land_area <= 5.0"), and nothing is saved.
5.  **Approval Path**: If all rules pass, the application is stored in the database with a default status of `pending`, awaiting manual Officer review.

## Key Design Decisions
*   **Dynamic JSON Rules**: Hardcoding eligibility logic inside Python functions would require code deployments for every new scheme. Storing rules as JSON (`condition_field`, `operator`, `value`) allows Admins to create new, dynamic schemes at runtime which the `EligibilityEngine` can evaluate generically.

## Source Evidence
*   `backend/app/services/eligibility_engine.py`
*   `backend/app/services/application_service.py`

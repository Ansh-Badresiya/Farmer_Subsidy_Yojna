# Subsidy Application Flow

## Purpose

Answers: **What happens step-by-step when a farmer applies for a subsidy scheme?**

The backend automatically evaluates dynamic eligibility rules before saving any application record.

## Diagram

```mermaid
sequenceDiagram
    actor Farmer
    participant FE as Frontend
    participant API as FastAPI /farmer
    participant Engine as EligibilityEngine
    participant DB as PostgreSQL

    Farmer->>FE: Fill form, click Submit
    FE->>API: POST /api/v1/farmer/schemes/{id}/apply

    API->>DB: Fetch scheme rules + farmer profile
    DB-->>API: SubsidyScheme + Farmer + Farm data

    API->>Engine: evaluate_scheme_with_reasons(scheme, farmer, farm)

    loop For each EligibilityRule in scheme
        Engine->>Engine: parse JSON rule logic
        Engine->>Engine: compare farmer/farm field vs rule value
    end

    Engine-->>API: is_eligible, reasons[]

    alt Farmer does not meet eligibility rules
        API-->>FE: 400 — ineligible + reasons
        FE-->>Farmer: Show why application was rejected
    else All rules pass
        API->>DB: INSERT subsidy_applications (status = pending)
        DB-->>API: Saved application
        API-->>FE: 201 Created
        FE-->>Farmer: Redirect to Application Tracking
    end
```

## How to Read This Diagram

- Eligibility rules are stored in the database as JSON (`condition_field`, `operator`, `value`), so Admins can create new schemes without code changes.
- If any single rule fails, the application is **never saved** — the farmer sees exactly which rules they failed.
- On success, the application is persisted with `status = pending` and waits for Officer review.

## Source Evidence

- `backend/app/api/v1/endpoints/farmer.py` — apply endpoint
- `backend/app/services/eligibility_engine.py` — rule evaluation
- `backend/app/services/application_service.py` — state transitions
- `backend/app/models/eligibility_rule.py` — rule structure

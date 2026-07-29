# Entity-Relationship Diagram

## Purpose

Answers: **What does the PostgreSQL database schema look like?**

This diagram is derived directly from the SQLAlchemy ORM models and shows every table, its key columns, and the FK relationships between them.

## Diagram

```mermaid
erDiagram
    users {
        uuid id PK
        varchar email
        varchar password_hash
        varchar full_name
        varchar role
        boolean is_active
    }

    farmers {
        uuid id PK
        uuid user_id FK
        varchar phone
        varchar state
        varchar district
    }

    farms {
        uuid id PK
        uuid farmer_id FK
        float total_area_hectares
        varchar soil_type
        varchar irrigation_type
    }

    crop_history {
        uuid id PK
        uuid farm_id FK
        varchar crop_name
        float yield_per_hectare
        int year
    }

    subsidy_schemes {
        uuid id PK
        uuid created_by FK
        varchar name
        float max_amount
        boolean is_active
    }

    eligibility_rules {
        uuid id PK
        uuid scheme_id FK
        varchar condition_field
        varchar condition_operator
        varchar condition_value
    }

    subsidy_applications {
        uuid id PK
        uuid farmer_id FK
        uuid scheme_id FK
        uuid assigned_officer_id FK
        varchar status
        varchar remarks
    }

    users ||--o| farmers : "has profile"
    farmers ||--o{ farms : "owns"
    farms ||--o{ crop_history : "records"
    users ||--o{ subsidy_schemes : "creates"
    subsidy_schemes ||--o{ eligibility_rules : "requires"
    farmers ||--o{ subsidy_applications : "submits"
    subsidy_schemes ||--o{ subsidy_applications : "receives"
    users ||--o{ subsidy_applications : "reviews"
```

## How to Read This Diagram

- `||--o|` = one-to-zero-or-one (e.g., a User has at most one Farmer profile).
- `||--o{` = one-to-many (e.g., a Farmer can have many farms).
- `assigned_officer_id` in `subsidy_applications` references the `users` table (an Officer is also a User).
- All primary keys are UUIDs to prevent enumeration and simplify distributed data.

## Source Evidence

- `backend/app/models/user.py`
- `backend/app/models/farmer.py`
- `backend/app/models/farm.py`
- `backend/app/models/crop_history.py`
- `backend/app/models/subsidy_scheme.py`
- `backend/app/models/eligibility_rule.py`
- `backend/app/models/subsidy_application.py`

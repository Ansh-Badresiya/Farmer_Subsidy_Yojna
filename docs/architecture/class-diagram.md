# Domain Class Diagram

## Purpose

Answers: **What are the core domain objects, their key attributes, and how are they related?**

This diagram represents the SQLAlchemy ORM models — the authoritative source for the application's data model.

## Diagram

```mermaid
classDiagram
    class User {
        +UUID id
        +String email
        +String password_hash
        +UserRole role
        +Boolean is_active
    }

    class Farmer {
        +UUID id
        +UUID user_id
        +String state
        +String district
        +String phone
    }

    class Farm {
        +UUID id
        +UUID farmer_id
        +Float total_area_hectares
        +String soil_type
        +String irrigation_type
    }

    class SubsidyScheme {
        +UUID id
        +UUID created_by
        +String name
        +Float max_amount
        +Boolean is_active
    }

    class EligibilityRule {
        +UUID id
        +UUID scheme_id
        +String condition_field
        +String condition_operator
        +String condition_value
    }

    class SubsidyApplication {
        +UUID id
        +UUID farmer_id
        +UUID scheme_id
        +UUID assigned_officer_id
        +String status
        +String remarks
    }

    User "1" --> "0..1" Farmer : has profile
    Farmer "1" --> "0..*" Farm : owns
    SubsidyScheme "1" --> "0..*" EligibilityRule : requires
    Farmer "1" --> "0..*" SubsidyApplication : submits
    SubsidyScheme "1" --> "0..*" SubsidyApplication : receives
    User "1" --> "0..*" SubsidyApplication : reviews as Officer
```

## How to Read This Diagram

- `User` is the central identity entity. Every person in the system has a `User` record.
- A `User` with role `farmer` will also have a linked `Farmer` profile (one-to-one).
- A `Farmer` can own multiple `Farm` records.
- `SubsidyScheme` records are created by Admin users and carry a list of `EligibilityRule` objects.
- When a Farmer applies, a `SubsidyApplication` is created, linking the Farmer, the Scheme, and eventually an assigned Officer (also a `User`).

## Source Evidence

- `backend/app/models/user.py`
- `backend/app/models/farmer.py`
- `backend/app/models/farm.py`
- `backend/app/models/subsidy_scheme.py`
- `backend/app/models/eligibility_rule.py`
- `backend/app/models/subsidy_application.py`

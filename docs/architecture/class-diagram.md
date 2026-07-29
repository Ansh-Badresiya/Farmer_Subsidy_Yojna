# Class / Domain Diagram

## Purpose
This diagram illustrates the core domain entities within the backend application. Because FarmIntel uses a data-centric architecture heavily relying on SQLAlchemy models, this diagram maps the primary Object-Relational classes and their logical relationships.

## Diagram

```mermaid
classDiagram
    class User {
        +UUID id
        +String email
        +String full_name
        +UserRole role
        +Boolean is_active
    }

    class Farmer {
        +UUID id
        +String phone
        +String state
        +String district
        +String village
    }

    class Farm {
        +UUID id
        +Float total_area_hectares
        +String soil_type
        +String irrigation_type
    }

    class SubsidyScheme {
        +UUID id
        +String name
        +Float max_amount
        +Boolean is_active
    }

    class EligibilityRule {
        +UUID id
        +String condition_field
        +String condition_operator
        +String condition_value
    }

    class SubsidyApplication {
        +UUID id
        +String status
        +String remarks
        +DateTime applied_at
    }

    %% Relationships
    User "1" -- "0..1" Farmer : profile
    Farmer "1" *-- "0..*" Farm : owns
    User "1" -- "0..*" SubsidyScheme : creates (Admin)
    SubsidyScheme "1" *-- "0..*" EligibilityRule : requires
    Farmer "1" -- "0..*" SubsidyApplication : submits
    SubsidyScheme "1" -- "0..*" SubsidyApplication : receives
    User "1" -- "0..*" SubsidyApplication : reviews (Officer)
```

## Key Entities
*   **User**: The root authentication and identity class. Contains role-based enums (`farmer`, `officer`, `admin`).
*   **Farmer**: An extension of the User profile containing specific demographic and location data necessary for ML and subsidies.
*   **Farm**: Associated with a Farmer, capturing physical data like soil and area.
*   **SubsidyScheme & EligibilityRule**: Created by Admins, representing available government grants and the conditions (rules) a farmer must meet to apply.
*   **SubsidyApplication**: The transactional pivot entity linking a Farmer applying to a Scheme, and eventually reviewed by an Officer.

## Key Design Decisions
*   **Composition vs Inheritance**: Instead of complex inheritance hierarchies, the backend utilizes composition (e.g., `Farmer` belongs to a `User` via a One-to-One relationship) allowing easy role scaling without schema fragmentation.

## Source Evidence
*   `backend/app/models/user.py`
*   `backend/app/models/farmer.py`
*   `backend/app/models/farm.py`
*   `backend/app/models/subsidy_scheme.py`
*   `backend/app/models/subsidy_application.py`
*   `backend/app/models/eligibility_rule.py`

# Use Case Diagram

## Purpose
This diagram defines the primary actors in the FarmIntel system and maps out the concrete, implemented capabilities they have within the platform.

## Diagram

```mermaid
flowchart LR
    %% Actors
    Farmer(("Farmer"))
    Officer(("Officer"))
    Admin(("Admin"))

    %% Use Cases
    subgraph FarmIntel Platform
        direction TB
        
        %% Farmer Cases
        UC_Register["Register Account"]
        UC_Login["Login / Auth"]
        UC_Profile["Manage Farm Profile"]
        UC_Apply["Apply for Subsidy"]
        UC_Track["Track Applications"]
        UC_Recommend["Get Smart Crop<br/>Recommendations"]
        
        %% Officer Cases
        UC_Review["Review Applications"]
        UC_Approve["Approve/Reject<br/>Applications"]
        
        %% Admin Cases
        UC_Users["Manage Users/Roles"]
        UC_Schemes["Manage Subsidy<br/>Schemes"]
        UC_Rules["Manage Eligibility<br/>Rules"]
    end

    %% Farmer Connections
    Farmer --> UC_Register
    Farmer --> UC_Login
    Farmer --> UC_Profile
    Farmer --> UC_Apply
    Farmer --> UC_Track
    Farmer --> UC_Recommend

    %% Officer Connections
    Officer --> UC_Login
    Officer --> UC_Review
    Officer --> UC_Approve

    %% Admin Connections
    Admin --> UC_Login
    Admin --> UC_Users
    Admin --> UC_Schemes
    Admin --> UC_Rules
```

## Actors / Participants
*   **Farmer**: The primary end-user of the platform. They can register themselves and interact with their own data (farms, crops, applications).
*   **Officer**: A staff member responsible for reviewing the queue of subsidy applications submitted by farmers and marking them as approved or rejected.
*   **Admin**: An administrative super-user who handles system-wide configurations, such as creating new subsidy schemes, defining eligibility rules, and managing user roles.

## Source Evidence
*   `frontend/src/App.jsx` (Frontend route configurations and Role-based Route Protection)
*   `backend/app/models/user.py` (`UserRole` Enum: `farmer`, `officer`, `admin`)
*   `backend/app/api/v1/endpoints/admin.py`, `officer.py`, `farmer.py`

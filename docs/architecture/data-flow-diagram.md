# Data Flow Diagram (DFD)

## Purpose
This Level-1 Data Flow Diagram maps how the core business entities (Profiles, Applications, Recommendations) move between the external actors, the application processes, and the database storage in FarmIntel.

## Diagram

```mermaid
flowchart LR
    %% External Entities (Actors)
    Farmer["Farmer"]
    Officer["Officer"]

    %% Processes
    P1(("1.0<br/>Profile<br/>Management"))
    P2(("2.0<br/>ML Crop<br/>Recommendation"))
    P3(("3.0<br/>Subsidy<br/>Application"))
    P4(("4.0<br/>Application<br/>Review"))

    %% Data Stores
    D1[("D1: Users & Farms")]
    D2[("D2: ML Models &<br/>Historical Data")]
    D3[("D3: Subsidy Schemes")]
    D4[("D4: Applications")]

    %% Data Flows (Farmer -> Processes)
    Farmer -->|"Farm & Soil Data"| P1
    Farmer -->|"Location & Season"| P2
    Farmer -->|"Application Details"| P3

    %% Data Flows (Processes <-> Stores)
    P1 <-->|"Read/Write Profile"| D1
    
    P2 <-->|"Fetch Location Context"| D1
    D2 -->|"Model Inference"| P2
    
    P3 -->|"Read Eligibility"| D3
    P3 -->|"Store Application"| D4
    P3 <-->|"Read Farm Info"| D1

    %% Data Flows (Officer -> Processes)
    D4 -->|"Pending Applications"| P4
    P4 -->|"Status Updates"| D4
    P4 <--|"Review Decisions"| Officer

    %% Data Flows (Process -> Farmer)
    P2 -->|"Yield & Crop Ranks"| Farmer
    P3 -->|"Submission Status"| Farmer
```

## Flow Description
1.  **Profile Management (1.0)**: The Farmer inputs their demographic and farm data. This is stored in `D1` (User/Farmer/Farm models).
2.  **ML Crop Recommendation (2.0)**: The Farmer requests a recommendation. The process reads the farmer's location from `D1`, loads local models/history from `D2`, and returns the processed Yield/Crop recommendations back to the Farmer.
3.  **Subsidy Application (3.0)**: The Farmer applies for a specific scheme. The process verifies the scheme exists in `D3`, correlates the farmer's data from `D1`, and persists the application state in `D4`.
4.  **Application Review (4.0)**: The Officer queries `D4` for pending applications, evaluates them, and writes the decision (Approved/Rejected) back to `D4`.

## Source Evidence
*   `backend/app/services/farmer_service.py` (Profile and Application flows)
*   `backend/app/services/ml_service.py` (Model Inference data flow)
*   `backend/app/api/v1/endpoints/officer.py` (Review flow)

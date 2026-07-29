# Data Flow Diagram

## Purpose

Answers: **How does data move through FarmIntel — where does it come from, what transforms it, and where does it end up?**

This Level-1 DFD focuses on the four core processes and the data that flows between actors and data stores.

## Diagram

```mermaid
flowchart TB
    Farmer(["Farmer"])
    Officer(["Officer"])

    subgraph Processes ["Core Processes (FastAPI Backend)"]
        P1["1. Profile Management"]
        P2["2. Crop Recommendation"]
        P3["3. Subsidy Application"]
        P4["4. Application Review"]
    end

    subgraph Stores ["Data Stores"]
        D1[("D1: Users & Farms<br/>PostgreSQL")]
        D2[("D2: ML Artifacts<br/>pkl + crop_train.csv")]
        D3[("D3: Subsidy Schemes<br/>PostgreSQL")]
        D4[("D4: Applications<br/>PostgreSQL")]
    end

    Farmer -->|"profile & farm data"| P1
    Farmer -->|"state, district, season"| P2
    Farmer -->|"selected scheme"| P3

    P1 -->|"read / write"| D1
    P2 -->|"read farmer location"| D1
    P2 -->|"load models & history"| D2
    P2 -->|"crop ranks + yield"| Farmer
    P3 -->|"read scheme rules"| D3
    P3 -->|"read farm info"| D1
    P3 -->|"store application"| D4
    P3 -->|"submission result"| Farmer

    D4 -->|"pending applications"| P4
    Officer -->|"review decision"| P4
    P4 -->|"update status"| D4
```

## How to Read This Diagram

- **Rounded rectangles** (actors) are external entities — they initiate or receive data.
- **Flat rectangles** (processes) are backend operations that transform data.
- **Cylinders** (stores) are persistent data stores — either PostgreSQL tables or local ML files.
- Arrows show the direction of data movement and are labelled with the data payload.

## Source Evidence

- `backend/app/services/farmer_service.py` — profile and application flows
- `backend/app/services/ml_service.py` — ML inference data flow
- `backend/app/services/eligibility_engine.py` — rule evaluation
- `backend/app/api/v1/endpoints/officer.py` — review flow

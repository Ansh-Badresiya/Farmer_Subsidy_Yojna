# Crop Recommendation Flow

## Purpose
This sequence diagram illustrates the 3-stage Machine Learning inference orchestrator executed when a farmer requests a smart crop recommendation. It highlights the in-process nature of the inference.

## Diagram

```mermaid
sequenceDiagram
    actor Farmer
    participant React as Frontend (React)
    participant Router as FastAPI (/recommend)
    participant ML_Service as MLService
    participant Store as _ArtifactStore (RAM)
    participant Models as Local Disk (.pkl)

    Farmer->>React: Selects State, District, Season
    React->>Router: POST /api/v1/farmer/recommend
    
    Router->>ML_Service: unified_recommend(state, district, season, year)
    
    %% Stage 1
    Note over ML_Service, Models: Stage 1: XGBoost (Crop Categories)
    ML_Service->>Store: load_stage1()
    Store->>Models: Read .pkl (if not cached)
    Models-->>Store: XGBoost & Encoders
    ML_Service->>ML_Service: predict_proba(X) -> Top K Categories
    
    %% Stage 2
    Note over ML_Service, Models: Stage 2: Historical Lookup
    ML_Service->>Store: load_history()
    Store->>Models: Read crop_train.csv (if not cached)
    Models-->>Store: Pandas DataFrame
    ML_Service->>ML_Service: Filter DataFrame by District & Category -> Top K Crops
    
    %% Stage 3
    Note over ML_Service, Models: Stage 3: Random Forest (Yield)
    ML_Service->>Store: load_stage3()
    Store->>Models: Read yield .pkl (if not cached)
    Models-->>Store: Random Forest & Encoders
    
    loop For each Top Crop
        ML_Service->>ML_Service: predict(X) -> log(Yield) -> expm1 -> kg/ha
    end
    
    ML_Service-->>Router: Assembled JSON payload (Categories + Yields)
    Router-->>React: 200 OK (Recommendation Data)
    React-->>Farmer: Displays Dashboard Recommendations
```

## Flow Description
1.  **Request Initiation**: The frontend submits a recommendation request with location and season data.
2.  **Artifact Loading (Lazy)**: The `MLService` delegates to `_ArtifactStore` which checks if the models are loaded in memory. If not, it deserializes them from disk (`.pkl` and `.csv`).
3.  **Stage 1 (XGBoost)**: Predicts the most viable broad crop categories.
4.  **Stage 2 (CSV Lookup)**: Filters a historical dataset in Pandas to find the specific crops historically grown in that district under those categories.
5.  **Stage 3 (Random Forest)**: Predicts the exact yield (kg/ha) for those specific crops.
6.  **Response**: The backend aggregates the results into a globally sorted array and returns it to the frontend in a single network round-trip.

## Key Design Decisions
*   **Unified Endpoint**: Instead of the frontend chaining three separate API calls, the backend orchestrates the workflow, reducing latency and frontend complexity.
*   **Lazy Loading via Singleton**: The `_ArtifactStore` ensures the heavy ML models are only loaded into RAM when explicitly requested, speeding up server boot time.

## Source Evidence
*   `backend/app/api/v1/endpoints/recommend.py`
*   `backend/app/services/ml_service.py`

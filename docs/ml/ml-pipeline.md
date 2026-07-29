# Machine Learning Pipeline

## Purpose
This document maps the implementation of the ML sub-system, demonstrating how offline datasets are trained into serialized artifacts, and how the FastAPI backend orchestrates those artifacts in-process during an active client request.

## Diagram

```mermaid
flowchart TB
    %% Offline Training Pipeline
    subgraph Offline_Training ["Offline Training Pipeline (Notebooks)"]
        direction LR
        Dataset[("crop_train.csv\n(Historical Data)")]
        Preprocess["Cleaning &\nEncoding"]
        
        Train_XGB["Train XGBoost\n(Crop Category)"]
        Train_RF["Train Random Forest\n(Yield Regression)"]
        
        Serialize["Pickle Artifacts"]
        
        Dataset --> Preprocess
        Preprocess --> Train_XGB
        Preprocess --> Train_RF
        Train_XGB --> Serialize
        Train_RF --> Serialize
    end

    %% Storage
    subgraph Artifacts ["ml-models-v2/"]
        direction TB
        XGB_Model["crop_category_xgboost.pkl"]
        Encoders["ordinal_encoder.pkl\nlabel_encoder.pkl"]
        RF_Model["yield_random_forest.pkl"]
        History["crop_train.csv\n(Lookup copy)"]
    end
    Serialize -.->|Save to Disk| Artifacts

    %% Online Inference Pipeline
    subgraph Online_Inference ["Online Inference Pipeline (ml_service.py)"]
        direction TB
        Req["HTTP POST\n/recommend"]
        
        S1["Stage 1:\nPredict Top-3\nCategories (XGB)"]
        S2["Stage 2:\nLookup Top-3 Crops\nper Category (CSV)"]
        S3["Stage 3:\nPredict Yield\n(RF)"]
        
        Res["Return JSON\nRecommendation"]
        
        Req --> S1
        S1 --> S2
        S2 --> S3
        S3 --> Res
    end

    %% Interactions
    XGB_Model -.->|Lazy Load| S1
    Encoders -.->|Lazy Load| S1
    History -.->|Pandas Filter| S2
    RF_Model -.->|Lazy Load| S3
    
    classDef offline fill:#eceff1,stroke:#607d8b,stroke-width:2px,stroke-dasharray: 5 5;
    classDef storage fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef online fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    
    class Offline_Training offline;
    class Artifacts storage;
    class Online_Inference online;
```

## Pipeline Components

### 1. Offline Training Pipeline
*   Executed locally (or in separate environments) using Jupyter Notebooks.
*   Transforms raw agricultural datasets into predictive models.
*   **Outputs**: Generates `.pkl` files (Pickle serialization) containing the trained XGBoost Classifier, Random Forest Regressor, and necessary data encoders.

### 2. Artifact Storage
*   Located locally in the repository (e.g., `ml-models-v2/` or cached via `ModelDownloader`).
*   Holds the models and a stripped-down version of the dataset (`crop_train.csv`) used for frequency lookups.

### 3. Online Inference Pipeline (`ml_service.py`)
Executes synchronously within the FastAPI runtime to provide recommendations without relying on an external ML microservice.
*   **Lazy Loading**: Utilizes a Singleton `_ArtifactStore` to load `.pkl` files into RAM only when the first recommendation is requested.
*   **Stage 1**: The XGBoost model predicts the top 3 crop *categories* (e.g., Cereals, Pulses) based on Location, Season, and Year.
*   **Stage 2**: A Pandas filter on `crop_train.csv` finds the top 3 specific *crops* (e.g., Wheat, Rice) historically grown for those categories in the specified district.
*   **Stage 3**: The Random Forest model predicts the yield (kg/ha) for the resulting crops.

## Key Design Decisions
*   **In-Process ML Orchestration**: Combines 3 distinct models/lookups into a single FastAPI endpoint to prevent the frontend from managing complex request chains.
*   **Singleton Artifact Store**: Prevents memory bloat and slow boot times by ensuring heavy ML models are loaded exactly once across all async API workers in FastAPI.

## Source Evidence
*   `backend/app/services/ml_service.py` (Orchestration and Lazy Loading)
*   `backend/app/api/v1/endpoints/recommend.py` (Endpoint routing)
*   `ml-models-v2/` (Existence of offline parameters and configurations)

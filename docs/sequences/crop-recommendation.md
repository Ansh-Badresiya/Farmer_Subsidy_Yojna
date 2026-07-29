# Crop Recommendation Flow

## Purpose

Answers: **What happens step-by-step when a farmer requests a crop recommendation?**

The entire 3-stage ML pipeline executes inside a single FastAPI request. There is no external ML service.

## Diagram

```mermaid
sequenceDiagram
    actor Farmer
    participant FE as Frontend
    participant API as FastAPI /recommend
    participant ML as MLService
    participant Store as ArtifactStore

    Farmer->>FE: Select state, district, season, year
    FE->>API: POST /api/v1/farmer/recommend

    Note over API, Store: Stage 1 — Crop Category Prediction (XGBoost)
    API->>ML: predict_crop_categories(state, district, season, year)
    ML->>Store: load_stage1() — lazy-load XGBoost + encoders
    ML->>ML: encode features, predict_proba()
    ML-->>API: top-K categories with probabilities

    Note over API, Store: Stage 2 — Historical Crop Lookup
    loop for each category
        API->>ML: get_top_crops_for_category(category)
        ML->>Store: load_history() — lazy-load crop_train.csv
        ML->>ML: Pandas filter by district + category
        ML-->>API: top-K crops with frequency scores
    end

    Note over API, Store: Stage 3 — Yield Prediction (Random Forest)
    loop for each crop
        API->>ML: predict_yield(crop, category)
        ML->>Store: load_stage3() — lazy-load RF + encoders
        ML->>ML: encode features, predict() -> expm1 -> kg/ha
        ML-->>API: predicted yield
    end

    API-->>FE: 200 OK — {categories, top_crops, yields}
    FE-->>Farmer: Display recommendations dashboard
```

## How to Read This Diagram

- `ArtifactStore` is a singleton that loads `.pkl` files **once** per process. Subsequent calls use in-memory objects.
- Stage 2 is **not a model** — it is a Pandas frequency count on a CSV file.
- Stages 1, 2, and 3 are orchestrated in a single `POST /recommend` call — the frontend receives everything in one response.

## Source Evidence

- `backend/app/api/v1/endpoints/recommend.py` — orchestration logic
- `backend/app/services/ml_service.py` — `_ArtifactStore`, all three stage methods

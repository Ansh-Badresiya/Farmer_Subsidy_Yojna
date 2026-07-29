# Machine Learning Pipeline

## Purpose

Answers: **How are ML models trained, stored, and used at inference time?**

The ML system has two clearly separate phases: an **offline training** phase (run manually via notebooks) and an **online inference** phase (executed in-process inside FastAPI on every recommendation request).

## Offline Training Pipeline

```mermaid
flowchart LR
    DS[("crop_train.csv")]
    Pre["Clean & Encode<br/>(OrdinalEncoder)"]
    XGB_T["Train XGBoost<br/>(Crop Category)"]
    RF_T["Train Random Forest<br/>(Yield Regression)"]
    Out["Serialize<br/>(.pkl files)"]

    DS --> Pre
    Pre --> XGB_T
    Pre --> RF_T
    XGB_T --> Out
    RF_T --> Out
```

Artifacts saved to `ml-models-v2/`:
- `crop_category_xgboost.pkl`
- `yield_random_forest.pkl`
- `ordinal_encoder.pkl` / `label_encoder.pkl` / `yield_ordinal_encoder.pkl`
- `crop_train.csv` (copy for Stage 2 lookup)

---

## Online Inference Pipeline

Triggered by `POST /api/v1/farmer/recommend`. All three stages execute in the same FastAPI process.

```mermaid
flowchart TB
    Req["POST /recommend<br/>(state, district, season, year)"]

    subgraph S1 ["Stage 1 — XGBoost"]
        S1_A["Encode features<br/>(OrdinalEncoder)"]
        S1_B["predict_proba()<br/>Top-K Categories"]
        S1_A --> S1_B
    end

    subgraph S2 ["Stage 2 — Historical Lookup"]
        S2_A["Filter crop_train.csv<br/>by district + category"]
        S2_B["Rank by frequency<br/>Top-K Crops"]
        S2_A --> S2_B
    end

    subgraph S3 ["Stage 3 — Random Forest"]
        S3_A["Encode features"]
        S3_B["predict() -> log yield<br/>-> expm1 -> kg/ha"]
        S3_A --> S3_B
    end

    Res["Return JSON<br/>{categories, top_crops, yields}"]

    Req --> S1
    S1 --> S2
    S2 --> S3
    S3 --> Res
```

## How to Read This Diagram

- **Offline pipeline** (top) runs once to produce saved model files.
- **Online pipeline** (bottom) runs on every recommendation request inside FastAPI.
- Artifact loading is lazy — the `_ArtifactStore` singleton loads `.pkl` files into RAM on the first request and reuses them for all subsequent requests.
- Stage 2 is not a model — it is a Pandas frequency count on the historical CSV.

## Source Evidence

- `backend/app/services/ml_service.py` — `_ArtifactStore`, all three stages
- `backend/app/api/v1/endpoints/recommend.py` — endpoint orchestration
- `ml-models-v2/` — artifact directory

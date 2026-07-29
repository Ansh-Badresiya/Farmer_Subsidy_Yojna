# FarmIntel Architecture Documentation

Welcome to the technical documentation for the FarmIntel project. This documentation provides a comprehensive view of the system's architecture, components, data flows, and infrastructure, based on the current actual implementation.

## Documentation Index

### 1. High-Level Architecture
*   **[System Architecture Overview](architecture/system-architecture.md)**: The highest-level technical diagram showing the frontend, backend, database, and ML layers.
*   **[Use Case Diagram](architecture/use-case-diagram.md)**: Details the actors (Farmer, Officer, Admin) and their implemented capabilities.
*   **[Data Flow Diagram (DFD)](architecture/data-flow-diagram.md)**: Illustrates how key data moves and transforms through the system.

### 2. Detailed Architecture
*   **[Component Diagram](architecture/component-diagram.md)**: The internal logical structure of the FarmIntel Modular Monolith (API, Services, ORM).
*   **[Class/Domain Diagram](architecture/class-diagram.md)**: The core domain objects and their relationships.
*   **[ER / Database Diagram](database/er-diagram.md)**: The physical database schema mapped from SQLAlchemy models.

### 3. Machine Learning
*   **[ML Pipeline Diagram](ml/ml-pipeline.md)**: Documentation of the offline training and in-process online inference workflows (XGBoost & Random Forest).

### 4. Workflows & Sequences
*   **[Sequence Diagrams Index](sequences/README.md)**: 
    *   [Authentication & JWT Lifecycle](sequences/authentication.md)
    *   [Crop Recommendation Pipeline](sequences/crop-recommendation.md)
    *   [Subsidy Application Flow](sequences/subsidy-application.md)

### 5. Infrastructure
*   **[Deployment Architecture](deployment/deployment-architecture.md)**: Local development (Docker Compose) and production environments.

---

*This documentation is strictly based on the implemented source code, preserving architectural honesty and serving as a reliable single source of truth for engineering discussions.*

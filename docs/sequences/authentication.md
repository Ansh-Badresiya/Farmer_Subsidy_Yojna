# Authentication Flow

## Purpose

Answers: **How does a user log in and how does every subsequent request prove identity?**

FarmIntel uses stateless JWT Bearer authentication. No sessions are stored in the database.

## Diagram

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as FastAPI /auth
    participant DB as PostgreSQL

    Note over User, DB: Login

    User->>FE: Submit email + password
    FE->>API: POST /api/v1/auth/login
    API->>DB: SELECT user WHERE email = ?
    DB-->>API: User row + password_hash

    alt Invalid credentials
        API-->>FE: 400 Bad Request
        FE-->>User: Show error
    else Valid credentials
        API->>API: bcrypt.verify(password, hash)
        API->>API: create_access_token(sub=user_id)
        API-->>FE: 200 OK — access_token (JWT)
        FE->>FE: Store token in memory
    end

    Note over User, DB: Subsequent Protected Request

    FE->>API: GET /api/v1/farmer/me — Authorization: Bearer token
    API->>API: Depends(get_current_user)
    API->>API: Decode JWT, verify signature & expiry
    API->>DB: SELECT user WHERE id = token.sub
    DB-->>API: User record
    API-->>FE: 200 OK — user data
```

## How to Read This Diagram

- The **Login** section (top half) shows how a JWT is issued.
- The **Protected Request** section (bottom half) shows how the same token is verified on every subsequent call using FastAPI's `Depends(get_current_user)`.
- There are **no refresh tokens** — the token expires after `ACCESS_TOKEN_EXPIRE_MINUTES` (default 30 min, configurable via env).

## Source Evidence

- `backend/app/api/v1/endpoints/auth.py` — login, register, change-password routes
- `backend/app/core/security.py` — `create_access_token`, `hash_password`, `verify_password`
- `backend/app/api/dependencies.py` — `get_current_user`, `require_role`
- `.env.example` — `SECRET_KEY`, `ALGORITHM=HS256`, `ACCESS_TOKEN_EXPIRE_MINUTES`

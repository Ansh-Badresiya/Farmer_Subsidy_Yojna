# Authentication Flow

## Purpose
This sequence diagram details the implemented JSON Web Token (JWT) based authentication lifecycle, from the initial login request to accessing a protected resource.

## Diagram

```mermaid
sequenceDiagram
    actor User
    participant Frontend as React SPA
    participant API as FastAPI (/auth/login)
    participant Auth as Auth module
    participant DB as PostgreSQL (Users Table)

    User->>Frontend: Enters email & password
    Frontend->>API: POST /api/v1/auth/login {email, password}
    
    API->>Auth: Validate Credentials
    Auth->>DB: Query User by Email
    DB-->>Auth: Returns User Record & Password Hash
    
    Auth->>Auth: bcrypt.verify(password, hash)
    
    alt Invalid Credentials
        Auth-->>API: raise HTTPException (400)
        API-->>Frontend: 400 Bad Request
        Frontend-->>User: Show Error Message
    else Valid Credentials
        Auth->>Auth: create_access_token(sub: user_id)
        Auth-->>API: Returns token string
        API-->>Frontend: 200 OK {access_token, token_type: "bearer"}
    end
    
    %% Protected Route Access
    Note over User, DB: Accessing Protected Route
    
    Frontend->>API: GET /api/v1/farmer/me (Header: Authorization: Bearer <token>)
    API->>Auth: Depends(get_current_user)
    Auth->>Auth: Decode & Validate JWT signature/expiration
    Auth->>DB: Fetch User by ID from token sub
    DB-->>Auth: User Record
    Auth-->>API: User Object
    API-->>Frontend: 200 OK {user data}
```

## Flow Description
1.  **Credential Submission**: The user enters their credentials in the frontend login form.
2.  **Validation**: The FastAPI route delegates to the Auth module which fetches the user record via SQLAlchemy.
3.  **Password Check**: `bcrypt` verifies the plaintext password against the stored database hash.
4.  **JWT Creation**: If valid, a JWT is signed using the application's `SECRET_KEY` and returned as a Bearer token.
5.  **Protected Endpoints**: For subsequent requests, the frontend sends the token in the `Authorization` header. The `get_current_user` dependency intercepts the request, validates the token signature, and injects the authenticated `User` object into the endpoint logic.

## Key Design Decisions
*   **Stateless Authentication**: The backend does not maintain sessions in the database or Redis, relying entirely on the cryptographic integrity of the JWT.
*   **OAuth2 Password Bearer**: The FastAPI implementation conforms to the standard OAuth2 specification, making it easily testable via Swagger UI.

## Source Evidence
*   `backend/app/api/v1/endpoints/auth.py`
*   `backend/app/core/security.py` (assumed location of `create_access_token` and hashing logic based on imports)

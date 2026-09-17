```mermaid
flowchart TD
    A[Customer submits order] --> B{User authenticated?}

    B -- No --> C[Return authentication error]
    B -- Yes --> D[Load cart]

    D --> E{Cart has items?}
    E -- No --> F[Return empty cart error]
    E -- Yes --> G{Items belong to same restaurant?}

    G -- No --> H[Return restaurant validation error]
    G -- Yes --> RA{Restaurant is active?}

    RA -- No --> RB[Return restaurant not found error]
    RA -- Yes --> I[Validate item availability]

    I --> J{All items available?}
    J -- No --> K[Return unavailable item error]
    J -- Yes --> L[Validate delivery address]

    L --> M{Address valid?}
    M -- No --> N[Return address error]
    M -- Yes --> O[Begin database transaction]

    O --> P[Calculate order totals]
    P --> Q[Create order with initial status]
    Q --> R[Create order item snapshots]
    R --> S[Create initial OrderTracking record]
    S --> T[Create order Transaction record]
    T --> U[Clear or convert cart]
    U --> V[Commit database transaction]

    V --> W[Return order details]
```

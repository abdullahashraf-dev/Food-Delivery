```mermaid
flowchart TD
    A[Customer requests order details] --> B{User authenticated?}

    B -- No --> C[Return authentication error]
    B -- Yes --> D[Read order ID from request]

    D --> E[Load order by order ID and customer ID]

    E --> F{Order exists and belongs to customer?}
    F -- No --> G[Return order not found error]
    F -- Yes --> H[Load complete order details]

    H --> I[Build order details response]
    I --> J[Return order details]
```

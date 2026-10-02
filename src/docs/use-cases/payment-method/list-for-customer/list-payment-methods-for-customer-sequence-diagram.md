```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Payment Method Controller
    participant Methods as Payment Method Service
    participant Store as Payment Method Repository

    Client->>API: GET /payment-methods<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader middleware

    alt x-customer-id header missing or invalid
        API-->>Client: 401 Unauthorized
    else valid customer header
        API->>Methods: listPaymentMethodsWithPreferredOneForCustomer(customerId)
        Methods->>Store: listActiveWithPreferredForCustomer(customerId)
        Store-->>Methods: active methods with isPreferred
        Methods-->>API: customerId + paymentMethods
        API-->>Client: 200 OK { customerId, paymentMethods }
    end
```

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Payment Method Controller
    participant Methods as Payment Method Service
    participant Store as Payment Method Repository

    Client->>API: GET /payment-methods<br/>[Header: Authorization: Bearer]
    API->>API: requireCustomerAuth middleware

    alt access token missing or invalid
        API-->>Client: 401 Unauthorized
    else valid access token
        API->>Methods: listPaymentMethodsWithPreferredOneForCustomer(customerId)
        Methods->>Store: listActiveWithPreferredForCustomer(customerId)
        Store-->>Methods: active methods with isPreferred
        Methods-->>API: customerId + paymentMethods
        API-->>Client: 200 OK { customerId, paymentMethods }
    end
```

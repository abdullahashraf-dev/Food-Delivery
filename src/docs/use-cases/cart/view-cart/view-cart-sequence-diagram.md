```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Cart Controller
    participant Auth as requireCustomerAuth
    participant Cart as Cart Service
    participant Store as Cart Repository

    Client->>API: GET /cart<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else valid customer
        API->>Cart: viewCart(customerId)
        Cart->>Store: findByCustomerId(customerId)
        Store-->>Cart: cart or null

        alt cart is null
            Cart-->>API: 404 Cart not found
            API-->>Client: 404 Cart not found
        else cart exists
            Cart->>Store: getCartItems(cartId)
            Store-->>Cart: lines
            Cart-->>API: cart + lines
            API-->>Client: 200 OK { cart }
        end
    end
```

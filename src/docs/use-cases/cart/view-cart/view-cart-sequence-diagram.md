```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Repository

    Client->>API: GET /cart<br/>[Header: x-guest-cart-token]
    API->>API: validateRequest guestToken middleware

    alt guestToken missing or invalid
        API-->>Client: 400 Bad Request
    else guestToken valid
        API->>Service: viewCart(guestToken)
        Service->>Store: findByGuestToken(guestToken)
        Store-->>Service: cart or null

        alt cart is null
            Service-->>API: 404 Cart not found
            API-->>Client: 404 Cart not found
        else cart exists
            Service->>Store: findCartItems(cartId)
            Store-->>Service: lines
            Service-->>API: cart + lines
            API-->>Client: 200 OK { cart }
        end
    end
```

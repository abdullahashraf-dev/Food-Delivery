```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Store (Redis/DB)

    Client->>API: GET /cart<br/>[Header: x-guest-cart-token: "uuid"]
    API->>Service: getCart(guestToken)
    
    alt guestToken missing
        Service-->>API: { guestToken: null, items: [], subtotal: 0 }
    else guestToken provided
        Service->>Store: getCart(guestToken)
        Store-->>Service: cartData (or null)
        alt Cart is null
            Service-->>API: { guestToken, restaurantId: null, items: [], subtotal: 0 }
        else Cart exists
            Service-->>API: { guestToken, restaurantId, items, subtotal }
        end
    end

    API-->>Client: 200 OK { cart }
```

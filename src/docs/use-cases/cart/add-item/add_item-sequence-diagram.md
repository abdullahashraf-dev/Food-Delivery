```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Store (Redis/DB)

    Client->>API: POST /cart/items { itemId, name, price, quantity, restaurantId }<br/>[Header: x-guest-cart-token: optional]
    API->>Service: addItem(guestToken, payload)
    
    alt guestToken is missing
        Service->>Service: Generate new UUID (guestToken)
    end

    Service->>Store: getCart(guestToken)
    Store-->>Service: existingCart (or empty cart)

    alt Cart has items from a different restaurant
        Service-->>API: 409 Conflict
        API-->>Client: 409 Conflict ("Cart contains items from another restaurant")
    else Valid (Same or First Restaurant)
        Service->>Service: Add item OR increment existing item quantity
        Service->>Store: setCart(guestToken, cartData, TTL=7days)
        Store-->>Service: OK
        Service-->>API: updatedCart
        API-->>Client: 200 OK { guestToken, cart: updatedCart }
    end
```

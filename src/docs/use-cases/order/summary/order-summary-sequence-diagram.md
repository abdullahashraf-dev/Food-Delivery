```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Order Controller
    participant Orders as Order Service
    participant Cart as Cart Service
    participant Store as Cart Repository

    Client->>API: GET /orders/summary<br/>[Header: x-guest-cart-token]
    API->>API: validateRequest guestToken middleware

    alt guestToken missing or invalid
        API-->>Client: 400 Bad Request
    else guestToken valid
        API->>Orders: getSummary(guestToken)
        Orders->>Cart: viewCart(guestToken)
        Cart->>Store: findByGuestToken(guestToken)
        Store-->>Cart: cart or null

        alt cart is null
            Cart-->>Orders: 404 Cart not found
            Orders-->>API: 404 Cart not found
            API-->>Client: 404 Cart not found
        else cart exists
            Cart->>Store: findCartItems(cartId)
            Store-->>Cart: lines
            Cart-->>Orders: cart + lines

            alt lines are empty
                Orders-->>API: 422 Cart is empty
                API-->>Client: 422 Cart is empty
            else cart has items
                Orders-->>API: cart + lines
                API-->>Client: 200 OK { restaurantId, items, subtotal, serviceFees, totalAmount }
            end
        end
    end
```

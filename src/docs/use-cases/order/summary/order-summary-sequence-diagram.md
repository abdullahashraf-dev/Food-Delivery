```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Order Controller
    participant Auth as requireCustomerAuth
    participant Orders as Order Service
    participant Cart as Cart Service
    participant Store as Cart Repository

    Client->>API: GET /orders/summary<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else valid customer
        API->>Orders: getSummary(customerId)
        Orders->>Cart: viewCart(customerId)
        Cart->>Store: findByCustomerId(customerId)
        Store-->>Cart: cart or null

        alt cart is null
            Cart-->>Orders: null
            Orders-->>API: 404 Cart not found
            API-->>Client: 404 Cart not found
        else cart exists
            Cart->>Store: getCartItems(cartId)
            Store-->>Cart: lines
            Cart-->>Orders: cart + lines

            alt lines are empty
                Orders-->>API: 422 Cart is empty
                API-->>Client: 422 Cart is empty
            else cart has items
                Orders-->>API: lines
                API-->>Client: 200 OK { restaurantId, items, subtotal, serviceFees, totalAmount }
            end
        end
    end
```

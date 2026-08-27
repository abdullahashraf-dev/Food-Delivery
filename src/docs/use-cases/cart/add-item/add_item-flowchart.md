```mermaid
flowchart TD
    Start([POST /cart/items]) --> CheckToken{Header 'x-guest-cart-token' present?}
    CheckToken -- No --> GenerateUUID[Generate new guestToken UUID]
    CheckToken -- Yes --> ExtractUUID[Extract existing guestToken]
    
    GenerateUUID --> ValidateInput{Valid itemId, qty > 0, restaurantId?}
    ExtractUUID --> ValidateInput

    ValidateInput -- Invalid --> Res400[Return 400 Bad Request]
    ValidateInput -- Valid --> LoadCart[(Fetch Cart by guestToken)]

    LoadCart --> CheckRestMatch{Cart has items from different restaurant?}
    CheckRestMatch -- Yes --> Res409[Return 409 Conflict: Clear cart first]
    CheckRestMatch -- No --> CheckItemInCart{Item already exists in Cart?}

    CheckItemInCart -- Yes --> IncrQty[Increment item.quantity by qty]
    CheckItemInCart -- No --> PushItem[Append new item object to cart.items]

    IncrQty --> PersistCart[(Save Cart & Refresh TTL)]
    PushItem --> PersistCart

    PersistCart --> Res200([Return 200 OK + Updated Cart + guestToken])
```

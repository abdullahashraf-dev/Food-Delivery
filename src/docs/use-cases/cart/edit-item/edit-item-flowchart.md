```mermaid
flowchart TD
    Start(["PATCH /cart/items/:itemId"]) --> ValidateInput{Valid quantity >= 0?}
    ValidateInput -- Invalid --> Res400[Return 400 Bad Request]
    ValidateInput -- Valid --> LoadCart[(Fetch Cart by guestToken)]

    LoadCart --> CheckItem{Item exists in cart.items?}
    CheckItem -- No --> Res404[Return 404 Item Not Found]
    CheckItem -- Yes --> CheckZero{quantity == 0?}

    CheckZero -- Yes --> FilterOut[Remove item from cart.items array]
    CheckZero -- No --> UpdateQty[Set item.quantity = new quantity]

    FilterOut --> PersistCart[(Save Cart & Refresh TTL)]
    UpdateQty --> PersistCart

    PersistCart --> Res200([Return 200 OK + Updated Cart])
```

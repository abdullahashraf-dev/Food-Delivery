```mermaid
flowchart TD
    Start(["DELETE /cart/items/:itemId"]) --> Auth{Valid customer Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Active{Account active and phone verified?}
    Active -- No --> Res403[Return 403 Forbidden]
    Active -- Yes --> ValidateInput{Valid itemId?}

    ValidateInput -- No --> Res400[Return 400 Bad Request]
    ValidateInput -- Yes --> LoadCartItem[(Fetch cart line by customerId + itemId)]

    LoadCartItem --> CartFound{Cart exists?}
    CartFound -- No --> Res404Cart[Return 404 Cart not found]
    CartFound -- Yes --> ItemFound{Item in this cart?}
    ItemFound -- No --> Res404Item[Return 404 Item not in cart]
    ItemFound -- Yes --> RemoveLine[Remove cart line]
    RemoveLine --> BuildResponse[Load lines + compute subtotal]
    BuildResponse --> Res200([Return 200 OK + Updated Cart])
```

```mermaid
flowchart TD
    Start(["DELETE /cart/items/:itemId"]) --> ValidateInput{Valid guestToken + itemId?}
    ValidateInput -- No --> Res400[Return 400 Bad Request]
    ValidateInput -- Yes --> LoadCartItem[(One query: cart by token + line by itemId)]

    LoadCartItem --> CartFound{Cart exists for this token?}
    CartFound -- No --> Res404Cart[Return 404 Cart not found]
    CartFound -- Yes --> ItemFound{Item in this cart?}
    ItemFound -- No --> Res404Item[Return 404 Item not in cart]
    ItemFound -- Yes --> RemoveLine[removeLine]
    RemoveLine --> BuildResponse[buildCartResponse]
    BuildResponse --> Res200([Return 200 OK + Updated Cart])
```

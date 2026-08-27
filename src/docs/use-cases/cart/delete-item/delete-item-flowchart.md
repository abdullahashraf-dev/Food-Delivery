```mermaid
flowchart TD
    Start(["DELETE /cart/items/:itemId"]) --> LoadCart[(Fetch Cart by guestToken)]
    LoadCart --> CheckItem{Item exists in cart.items?}
    CheckItem -- No --> Res404[Return 404 Item Not Found]
    CheckItem -- Yes --> RemoveItem[Filter out itemId from cart.items]

    RemoveItem --> PersistCart[(Save Cart & Refresh TTL)]
    PersistCart --> Res200([Return 200 OK + Updated Cart])
```

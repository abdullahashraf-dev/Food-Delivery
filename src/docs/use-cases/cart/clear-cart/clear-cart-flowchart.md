```mermaid
flowchart TD
    Start([DELETE /cart]) --> LoadCart[(Fetch Cart by guestToken)]
    LoadCart --> ResetState["Set cart.items = empty array & cart.restaurantId = null"]
    ResetState --> PersistCart[(Save Cart & Refresh TTL)]
    PersistCart --> Res200([Return 200 OK: Cart Cleared])
```

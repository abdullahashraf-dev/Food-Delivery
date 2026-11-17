```mermaid
flowchart TD
    Start(["GET /restaurants/recommended?limit"]) --> Validate{Valid limit?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Rank[(First slice of active restaurants with an enabled menu, highest rating first)]
    Rank --> Res200([Return 200 OK + restaurants])
```

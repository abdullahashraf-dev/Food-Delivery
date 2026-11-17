```mermaid
flowchart TD
    Start(["GET /restaurants/top-rated?page&limit"]) --> Validate{Valid page and limit?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Rank[(Active restaurants with an enabled menu, highest rating first)]
    Rank --> Res200([Return 200 OK + page])
```

```mermaid
flowchart TD
    Start(["GET /restaurants/search?name&page&limit"]) --> Validate{Valid name, page, and limit?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Search[(Active restaurants with an enabled menu whose name contains the text)]
    Search --> Res200([Return 200 OK + page])
```

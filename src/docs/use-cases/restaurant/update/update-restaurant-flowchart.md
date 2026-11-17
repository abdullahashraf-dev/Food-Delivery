```mermaid
flowchart TD
    Start(["PATCH /restaurants/:restaurantId"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid id and at least one allowed field?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Pair{Latitude and longitude sent together?}
    Pair -- No --> Res400
    Pair -- Yes --> Load[(Load restaurant by id)]

    Load --> Found{Restaurant exists?}
    Found -- No --> Res404[Return 404 Restaurant not found]
    Found -- Yes --> Owner{Caller owns this restaurant?}
    Owner -- No --> Res403[Return 403 Forbidden]
    Owner -- Yes --> Save[(Update only the sent fields)]
    Save --> Map[Map response including latitude and longitude]
    Map --> Res200([Return 200 OK + Restaurant])
```

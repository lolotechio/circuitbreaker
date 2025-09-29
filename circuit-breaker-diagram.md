# Circuit Breaker State Machine Diagram

```
        success                       call/raise circuit open
       ┌───────┐                           ┌───────┐
       │       │                           │       │
       │       │                           │       │
       │       │                           │       │
       │       │                           │       │
       ▼       │        fail               ▼       │
    ┌─────────────┐[threshold reached]  ┌─────────────┐
    │   CLOSED    │───────────────────> │    OPEN     │
    │             │<────────────┐       │             │
    └─────────────┘             |       └─────────────┘
       ▲       |                |          ▲       | reset timeout
       |       │                |          |       │
       |       │                |          |       │
       |       |                |     fail |       ▼
       |       |                |       ┌─────────────┐
       └───────┘                |       │ HALF-OPEN   │
  fail [under threshold]        └───────│             │
                                success └─────────────┘
```

## State Transitions

- **CLOSED → CLOSED**: On success or failure under threshold
- **CLOSED → OPEN**: When failure threshold is reached
- **OPEN → OPEN**: When calls are made (blocked)
- **OPEN → HALF-OPEN**: After reset timeout expires
- **HALF-OPEN → CLOSED**: On successful call (service recovered)
- **HALF-OPEN → OPEN**: On failed call (service still down)

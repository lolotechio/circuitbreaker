# Circuit Breaker TypeScript Demo

A minimal TypeScript demonstration project that implements the Circuit Breaker pattern to protect API calls from cascading failures in distributed systems.

## Overview

This project demonstrates how to implement a robust circuit breaker mechanism to ensure reliable communication with external services. The circuit breaker monitors function calls for failures and prevents further calls when a failure threshold is reached, protecting the system from repeatedly attempting to communicate with failing services.

## Circuit Breaker States

The circuit breaker operates in three distinct states:

### 1. **CLOSED** (Normal Operation)

- All calls are executed normally
- Failures are tracked and counted
- If consecutive failures reach the threshold, transitions to OPEN state

### 2. **OPEN** (Circuit Open)

- All calls are blocked immediately
- Returns error without attempting the protected function
- After a specified timeout, transitions to HALF-OPEN state

### 3. **HALF-OPEN** (Testing Recovery)

- Allows a limited number of calls to test service recovery
- If call succeeds: transitions back to CLOSED state
- If call fails: transitions back to OPEN state

## State Transition Diagram

The circuit breaker follows this state machine pattern:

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
       └───────┘                |       │  HALF-OPEN  │
  fail [under threshold]        └───────│             │
                                success └─────────────┘
```

For a detailed view, see [circuit-breaker-diagram.md](circuit-breaker-diagram.md)

## Project Structure

```
circuitbreaker/
├── src/
│   ├── circuit-breaker.ts    # Circuit breaker implementation
│   └── index.ts              # API service with circuit breaker integration
├── package.json              # Project dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # This file
```

## Features

- **Configurable Parameters**:

  - `failureThreshold`: Number of consecutive failures before opening (default: 3)
  - `timeout`: Individual request timeout (default: 5000ms)
  - `resetTimeout`: Wait time before attempting recovery (default: 10000ms)

- **State Management**: Proper state transitions with logging
- **Error Handling**: Comprehensive error handling and recovery
- **Demo Scenarios**: Includes failure simulation and recovery testing

## Installation

1. Clone the repository:

```bash
git clone https://github.com/lolotechio/circuitbreaker.git
cd circuitbreaker
```

2. Install dependencies:

```bash
npm install
```

## Usage

### Development Mode

```bash
npm run dev
```

### Build and Run

```bash
npm run build
npm start
```

## Demo Behavior

The demo will:

1. **Make a successful API call** to show normal operation
2. **Simulate service failures** using non-existent endpoints to trigger the circuit breaker
3. **Show circuit breaker opening** and blocking subsequent calls
4. **Wait for reset timeout** (12 seconds) to allow recovery testing
5. **Test recovery** with a successful call to demonstrate automatic recovery

## Example Output

```
=== Circuit Breaker Demo ===
Starting with successful API call...
Fetching post with ID: 1 (Circuit state: CLOSED)
=== API Response ===
ID: 1
Title: sunt aut facere repellat provident occaecati excepturi optio reprehenderit
Body: quia et suscipit...
User ID: 1
===================

=== Simulating Service Failures ===
Attempt 1:
Fetching post with ID: 999999 (Circuit state: CLOSED)
Failed to log post data: Error: Request failed with status code 404
Circuit breaker state: CLOSED
Failure count: 1

Attempt 2:
Fetching post with ID: 999999 (Circuit state: CLOSED)
Failed to log post data: Error: Request failed with status code 404
Circuit breaker state: CLOSED
Failure count: 2

Attempt 3:
Fetching post with ID: 999999 (Circuit state: CLOSED)
Failed to log post data: Error: Request failed with status code 404
Circuit breaker state: OPEN
Failure count: 3
Circuit breaker transitioning to OPEN state - 3 consecutive failures

Attempt 4:
Failed to log post data: Error: Circuit breaker is OPEN - calls are blocked
Circuit breaker state: OPEN
Failure count: 3
Time until next attempt: 8 seconds

=== Testing recovery ===
Circuit breaker transitioning to HALF_OPEN state
Fetching post with ID: 2 (Circuit state: HALF_OPEN)
=== API Response ===
ID: 2
Title: qui est esse
Body: est rerum tempore vitae...
User ID: 1
===================
Circuit breaker transitioning to CLOSED state - service recovered
```

## API Used

This demo uses the [JSONPlaceholder API](https://jsonplaceholder.typicode.com) - a free testing API that simulates external service communication scenarios.

## Requirements Fulfilled

✅ **Circuit Breaker Pattern**: Implements the complete circuit breaker pattern with three states  
✅ **State Transitions**: Proper transitions between CLOSED → OPEN → HALF-OPEN → CLOSED  
✅ **Failure Tracking**: Monitors consecutive failures and triggers state changes  
✅ **Timeout Management**: Configurable timeouts for requests and recovery attempts  
✅ **Error Protection**: Prevents cascading failures by blocking calls when circuit is open  
✅ **Recovery Testing**: Automatic testing of service recovery in HALF-OPEN state  
✅ **Generic Application**: Designed for any external service communication scenarios  
✅ **TypeScript Implementation**: Fully typed with proper interfaces and error handling

## Design Pattern

This implementation follows the **Circuit Breaker** design pattern, which is particularly useful for:

- Protecting against cascading failures
- Providing fast failure responses
- Enabling automatic recovery detection
- Improving system resilience in distributed environments

## License

This project is open source and available under the MIT License.

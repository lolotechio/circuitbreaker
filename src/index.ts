import axios from "axios";
import {
  CircuitBreaker,
  CircuitBreakerConfig,
  CircuitState,
} from "./circuit-breaker";

interface ApiResponse {
  id: number;
  title: string;
  body: string;
  userId: number;
}

class ApiService {
  private readonly baseUrl = "https://jsonplaceholder.typicode.com";
  private circuitBreaker: CircuitBreaker;

  constructor() {
    const config: CircuitBreakerConfig = {
      failureThreshold: 3, // Open circuit after 3 consecutive failures
      timeout: 5000, // 5 second timeout for individual requests
      resetTimeout: 10000, // Wait 10 seconds before trying again
    };
    this.circuitBreaker = new CircuitBreaker(config);
  }

  async fetchPost(id: number): Promise<ApiResponse> {
    return this.circuitBreaker.execute(async () => {
      console.log(
        `Fetching post with ID: ${id} (Circuit state: ${this.circuitBreaker.getState()})`
      );

      const response = await axios.get<ApiResponse>(
        `${this.baseUrl}/posts/${id}`,
        { timeout: 5000 }
      );

      return response.data;
    });
  }

  async logPostData(id: number): Promise<void> {
    try {
      const post = await this.fetchPost(id);
      console.log("=== API Response ===");
      console.log("ID:", post.id);
      console.log("Title:", post.title);
      console.log("Body:", post.body);
      console.log("User ID:", post.userId);
      console.log("===================");
    } catch (error) {
      console.error("Failed to log post data:", error);
      console.log(`Circuit breaker state: ${this.circuitBreaker.getState()}`);
      console.log(`Failure count: ${this.circuitBreaker.getFailureCount()}`);

      if (this.circuitBreaker.getState() === CircuitState.OPEN) {
        const timeUntilRetry = this.circuitBreaker.getTimeUntilNextAttempt();
        console.log(
          `Time until next attempt: ${Math.ceil(timeUntilRetry / 1000)} seconds`
        );
      }
    }
  }

  getCircuitBreakerState(): CircuitState {
    return this.circuitBreaker.getState();
  }
}

// Demo function to simulate service failures
async function simulateServiceFailure(apiService: ApiService): Promise<void> {
  console.log("\n=== Simulating Service Failures ===");

  // Try to call a non-existent endpoint to trigger failures
  for (let i = 1; i <= 5; i++) {
    try {
      console.log(`\nAttempt ${i}:`);
      await apiService.logPostData(999999); // Non-existent post ID
    } catch (error) {
      console.log(`Attempt ${i} failed as expected`);
    }

    // Small delay between attempts
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

// Main execution
async function main() {
  const apiService = new ApiService();

  console.log("=== Circuit Breaker Demo ===");
  console.log("Starting with successful API call...");

  // First, make a successful call
  await apiService.logPostData(1);

  // Then simulate failures to demonstrate circuit breaker
  await simulateServiceFailure(apiService);

  console.log("\n=== Waiting for circuit breaker reset ===");
  console.log("Waiting 12 seconds for circuit breaker to reset...");
  await new Promise((resolve) => setTimeout(resolve, 12000));

  console.log("\n=== Testing recovery ===");
  console.log("Attempting call after reset timeout...");
  await apiService.logPostData(2);

  console.log("\nDemo completed!");
}

// Run the demo
main().catch(console.error);

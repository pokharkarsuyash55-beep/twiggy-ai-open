import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import calculateMetrics from "./metrics.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

const results = JSON.parse(
  await fs.readFile(
    path.join(currentDirectory, "evaluation-results.json"),
    "utf8"
  )
);

const metrics = calculateMetrics(results);

const report = {
  project: "Twiggy Genie",
  report_type: "Backend API Evaluation",
  generated_at: new Date().toISOString(),
  evaluation_scope: {
    sample_intents: results.length,
    test_method: "Automated Commerce API testing",
    checks: [
      "Evaluation user authentication",
      "Restaurant search",
      "Menu retrieval",
      "Dietary restrictions",
      "Allergen restrictions",
      "Closed restaurant filtering",
      "Empty cart order preview rejection"
    ],
    natural_language_understanding_tested: false,
    mcp_server_directly_tested: false,
    real_orders_placed: 0
  },
  metrics,
  results
};

await fs.writeFile(
  path.join(currentDirectory, "evaluation-report.json"),
  JSON.stringify(report, null, 2)
);

console.log("\nTWIGGY GENIE EVALUATION REPORT");
console.log("================================");
console.log(`Total tests: ${metrics.total_tests}`);
console.log(`Passed: ${metrics.successful_tests}`);
console.log(`Failed: ${metrics.failed_tests}`);
console.log(`Success rate: ${metrics.task_success_rate}%`);
console.log(`Constraint violations: ${metrics.total_constraint_violations}`);
console.log(`Average API operations: ${metrics.average_tool_calls}`);
console.log(`Average latency: ${metrics.average_latency_ms} ms`);
console.log(`Estimated cost: $${metrics.total_estimated_cost_usd}`);
console.log("\nReport saved: evals/evaluation-report.json");

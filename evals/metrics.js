const calculateMetrics = (results) => {
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error("Evaluation results must be a non-empty array");
  }

  const totalTests = results.length;
  const successfulTests = results.filter(result => result.success === true).length;

  const totalViolations = results.reduce((total, result) => {
    return total + (Array.isArray(result.violations) ? result.violations.length : 0);
  }, 0);

  const totalToolCalls = results.reduce((total, result) => {
    return total + (Number(result.toolCalls) || 0);
  }, 0);

  const totalLatency = results.reduce((total, result) => {
    return total + (Number(result.latencyMs) || 0);
  }, 0);

  const totalCost = results.reduce((total, result) => {
    return total + (Number(result.costUsd) || 0);
  }, 0);

  return {
    total_tests: totalTests,
    successful_tests: successfulTests,
    failed_tests: totalTests - successfulTests,
    task_success_rate: Number(((successfulTests / totalTests) * 100).toFixed(2)),
    total_constraint_violations: totalViolations,
    average_tool_calls: Number((totalToolCalls / totalTests).toFixed(2)),
    average_latency_ms: Number((totalLatency / totalTests).toFixed(2)),
    total_estimated_cost_usd: Number(totalCost.toFixed(6)),
    average_estimated_cost_usd: Number((totalCost / totalTests).toFixed(6))
  };
};

export default calculateMetrics;

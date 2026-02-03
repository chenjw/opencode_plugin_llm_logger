// src/index.ts
var LLMLoggerPlugin = async ({ project, client, directory, worktree }) => {
  await client.app.log({
    service: "llm-logger",
    level: "info",
    message: "LLM Logger plugin initialized"
  });
  return {
    "tool.execute.after": async (input, output) => {
      if (input.tool === "llm" || input.tool === "llm.chat") {
        const logEntry = {
          timestamp: new Date().toISOString(),
          tool: input.tool,
          args: sanitizeArgs(input.args),
          result: sanitizeResult(output.result),
          error: output.error
        };
        await logLLMCall(logEntry);
      }
    }
  };
};
async function logLLMCall(logEntry) {
  const logDir = process.env.HOME + "/.opencode/logs";
  const logFile = logDir + "/llm_calls.jsonl";
  try {
    await Bun.write(logFile, "", { createPathIfMissing: true });
    const logLine = JSON.stringify(logEntry) + `
`;
    await Bun.write(logFile, logLine, { append: true });
  } catch (error) {
    console.error("[LLM Logger] Failed to write log:", error);
  }
}
function sanitizeArgs(args) {
  if (!args || typeof args !== "object") {
    return args;
  }
  const sanitized = { ...args };
  const sensitiveKeys = ["api_key", "authorization", "token", "password", "secret"];
  for (const key of Object.keys(sanitized)) {
    if (sensitiveKeys.some((sk) => key.toLowerCase().includes(sk))) {
      sanitized[key] = "***REDACTED***";
    }
  }
  return sanitized;
}
function sanitizeResult(result) {
  if (!result || typeof result !== "object") {
    return result;
  }
  const sanitized = { ...result };
  if (sanitized.content && typeof sanitized.content === "string") {
    sanitized.content = sanitized.content.slice(0, 1000);
  }
  return sanitized;
}
export {
  LLMLoggerPlugin
};

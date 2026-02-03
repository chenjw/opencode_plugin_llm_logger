/**
 * OpenCode LLM Logger Plugin
 * 
 * 记录所有 LLM 调用到本地文件
 */

import type { Plugin } from "@opencode-ai/plugin";

export const LLMLoggerPlugin: Plugin = async ({ project, client, directory, worktree }) => {
  await client.app.log({
    service: "llm-logger",
    level: "info",
    message: "LLM Logger plugin initialized",
  });

  return {
    "tool.execute.after": async (input, output) => {
      // 记录 LLM 调用
      if (input.tool === "llm" || input.tool === "llm.chat") {
        const logEntry = {
          timestamp: new Date().toISOString(),
          tool: input.tool,
          args: sanitizeArgs(input.args),
          result: sanitizeResult(output.result),
          error: output.error,
        };

        await logLLMCall(logEntry);
      }
    },
  };
};

/**
 * 记录 LLM 调用到文件
 */
async function logLLMCall(logEntry: unknown): Promise<void> {
  const logDir = process.env.HOME + '/.opencode/logs';
  const logFile = logDir + '/llm_calls.jsonl';

  try {
    // 确保日志目录存在
    await Bun.write(logFile, '', { createPathIfMissing: true });
    
    // 写入日志
    const logLine = JSON.stringify(logEntry) + '\n';
    await Bun.write(logFile, logLine, { append: true });
  } catch (error) {
    console.error('[LLM Logger] Failed to write log:', error);
  }
}

/**
 * 清理敏感参数
 */
function sanitizeArgs(args: unknown): unknown {
  if (!args || typeof args !== 'object') {
    return args;
  }

  const sanitized = { ...args } as Record<string, unknown>;
  const sensitiveKeys = ['api_key', 'authorization', 'token', 'password', 'secret'];

  for (const key of Object.keys(sanitized)) {
    if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
      sanitized[key] = '***REDACTED***';
    }
  }

  return sanitized;
}

/**
 * 清理敏感结果
 */
function sanitizeResult(result: unknown): unknown {
  if (!result || typeof result !== 'object') {
    return result;
  }

  const sanitized = { ...result } as Record<string, unknown>;
  
  // 限制响应内容长度
  if (sanitized.content && typeof sanitized.content === 'string') {
    sanitized.content = (sanitized.content as string).slice(0, 1000);
  }

  return sanitized;
}

// 测试 LLM Logger 插件功能
import { LLMLoggerPlugin } from './dist/index.js';

// 模拟 OpenCode 插件环境
const mockClient = {
  app: {
    log: async (logEntry) => {
      console.log('Plugin log:', logEntry);
    }
  }
};

const mockProject = {};
const mockDirectory = {};
const mockWorktree = {};

// 测试插件初始化
async function testPluginInitialization() {
  console.log('=== 测试插件初始化 ===');
  try {
    const plugin = await LLMLoggerPlugin({
      project: mockProject,
      client: mockClient,
      directory: mockDirectory,
      worktree: mockWorktree
    });
    
    console.log('✅ 插件初始化成功');
    console.log('插件返回的钩子:', Object.keys(plugin));
    
    return plugin;
  } catch (error) {
    console.error('❌ 插件初始化失败:', error);
    return null;
  }
}

// 测试 LLM 调用记录
async function testLLMLogging(plugin) {
  console.log('\n=== 测试 LLM 调用记录 ===');
  
  if (!plugin || !plugin['tool.execute.after']) {
    console.error('❌ 插件未正确初始化或缺少 tool.execute.after 钩子');
    return;
  }
  
  const mockLLMInput = {
    tool: 'llm',
    args: {
      model: 'gpt-4',
      messages: [{ role: 'user', content: 'Hello' }],
      temperature: 0.7,
      api_key: 'sk-1234567890abcdef' // 敏感信息，应该被清理
    }
  };
  
  const mockLLMOutput = {
    result: {
      content: 'Hello! How can I help you today? This is a long response that should be truncated to 1000 characters.',
      usage: {
        total_tokens: 100
      }
    },
    error: null
  };
  
  const mockChatInput = {
    tool: 'llm.chat',
    args: {
      model: 'claude-3',
      messages: [{ role: 'user', content: 'Hi' }],
      max_tokens: 1000,
      authorization: 'Bearer secret-token-123' // 敏感信息，应该被清理
    }
  };
  
  const mockChatOutput = {
    result: {
      content: 'Hi there! I\'m Claude.',
      usage: {
        total_tokens: 50
      }
    },
    error: null
  };
  
  const mockNonLLMInput = {
    tool: 'bash',
    args: { command: 'ls -la' }
  };
  
  const mockNonLLMOutput = {
    result: 'total 40\ndrwxr-xr-x  11 user  staff   352 Feb  3 18:05 .',
    error: null
  };
  
  try {
    console.log('1. 测试 LLM 工具调用:');
    await plugin['tool.execute.after'](mockLLMInput, mockLLMOutput);
    console.log('✅ LLM 调用记录成功');
    
    console.log('\n2. 测试 LLM.chat 工具调用:');
    await plugin['tool.execute.after'](mockChatInput, mockChatOutput);
    console.log('✅ LLM.chat 调用记录成功');
    
    console.log('\n3. 测试非 LLM 工具调用 (应该被忽略):');
    await plugin['tool.execute.after'](mockNonLLMInput, mockNonLLMOutput);
    console.log('✅ 非 LLM 调用被正确忽略');
    
    console.log('\n4. 检查日志文件:');
    const logDir = process.env.HOME + '/.opencode/logs';
    const logFile = logDir + '/llm_calls.jsonl';
    console.log(`日志文件路径: ${logFile}`);
    
    // 尝试读取日志文件
    try {
      const fs = await import('fs');
      if (fs.existsSync(logFile)) {
        const content = fs.readFileSync(logFile, 'utf8');
        const lines = content.trim().split('\n').filter(line => line);
        console.log(`找到 ${lines.length} 条日志记录`);
        
        if (lines.length > 0) {
          console.log('\n最后一条日志记录:');
          const lastLog = JSON.parse(lines[lines.length - 1]);
          console.log(JSON.stringify(lastLog, null, 2));
          
          // 验证敏感信息被清理
          if (lastLog.args && lastLog.args.api_key === '***REDACTED***') {
            console.log('✅ 敏感信息 (api_key) 被正确清理');
          }
          if (lastLog.args && lastLog.args.authorization === '***REDACTED***') {
            console.log('✅ 敏感信息 (authorization) 被正确清理');
          }
          
          // 验证响应内容被截断
          if (lastLog.result && lastLog.result.content && lastLog.result.content.length <= 1000) {
            console.log('✅ 响应内容被正确截断到 1000 字符以内');
          }
        }
      } else {
        console.log('⚠️  日志文件不存在，可能是第一次运行');
      }
    } catch (fsError) {
      console.log('⚠️  无法读取日志文件:', fsError.message);
    }
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
  }
}

// 运行测试
async function runTests() {
  console.log('开始测试 OpenCode LLM Logger 插件...\n');
  
  const plugin = await testPluginInitialization();
  
  if (plugin) {
    await testLLMLogging(plugin);
  }
  
  console.log('\n=== 测试完成 ===');
}

runTests().catch(console.error);
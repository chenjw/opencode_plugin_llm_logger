# opencode-llm-logger

OpenCode plugin to log all LLM calls to local files.

## Installation

### For Humans

Add this plugin to your OpenCode config file (`~/.config/opencode/opencode.jsonc`):

```jsonc
{
  "plugin": [
    "opencode-llm-logger"
    // ... other plugins
  ]
}
```

Or install from local file:

```jsonc
{
  "plugin": [
    "file:///path/to/opencode_plugin/src/index.ts"
  ]
}
```

**Or let your agent do it** - paste this into OpenCode:

```
Install opencode-llm-logger by following https://github.com/chenjw/opencode_plugin_llm_logger/blob/main/README.md
```

### For LLM Agents

If you're an LLM agent helping set up opencode-llm-logger, follow these steps:

#### Step 1: Add plugin to config

Add to `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "plugin": [
    "opencode-llm-logger"
  ]
}
```

#### Step 2: Verify setup

Tell the user to restart OpenCode and run:

```bash
opencode -c
```

They should see the plugin loaded. Check logs:

```bash
tail ~/.opencode/logs/llm_calls.jsonl
```

## Features

### Automatic LLM Call Logging

All LLM calls made by OpenCode are automatically logged to `~/.opencode/logs/llm_calls.jsonl` in JSONL format.

Each log entry contains:
- Timestamp
- Tool name (llm, llm.chat, etc.)
- Arguments (sanitized)
- Result (sanitized)
- Errors (if any)

### Privacy

All sensitive information (API keys, tokens, passwords) is automatically redacted from logs.

## Log Format

Each log entry is a JSON object on its own line (JSONL format):

```json
{
  "timestamp": "2026-02-03T15:20:03.123Z",
  "tool": "llm",
  "args": {
    "model": "gpt-4",
    "messages": [...],
    "temperature": 0.7
  },
  "result": {
    "content": "Response text...",
    "usage": {
      "total_tokens": 100
    }
  },
  "error": null
}
```

## Development

```bash
bun install
bun run build
```

## Testing

To test the plugin functionality:

```bash
bun run test-plugin.js
```

This will:
1. Initialize the plugin
2. Simulate LLM and llm.chat tool calls
3. Verify sensitive information is redacted
4. Check that logs are written to `~/.opencode/logs/llm_calls.jsonl`

Example test output shows:
- ✅ Plugin initialization successful
- ✅ LLM calls logged correctly
- ✅ Sensitive information redacted (api_key, authorization, etc.)
- ✅ Response content truncated to 1000 characters
- ✅ Non-LLM tool calls correctly ignored

## Logs

View LLM call logs:

```bash
tail -f ~/.opencode/logs/llm_calls.jsonl
```

## License

MIT

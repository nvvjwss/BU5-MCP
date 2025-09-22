#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { McpError, ErrorCode } from "@modelcontextprotocol/sdk/types.js";

// Import our modules
import { BIGQUERY_TOOLS, initializeBigQuery, toolHandlers } from './tools.js';
import { BIGQUERY_RESOURCES, resourceHandlers } from './resources.js';
import { BIGQUERY_PROMPTS, generatePromptMessage } from './prompts.js';

// Server setup with tools, resources, and prompts
const server = new Server(
  { name: "bigquery-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {}, prompts: {} } }
);

function log(level: 'info' | 'warn' | 'error', message: string, data?: any): void {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  
  if (data) {
    console.error(`${logMessage}:`, JSON.stringify(data, null, 2));
  } else {
    console.error(logMessage);
  }
}

// ---------------------- TOOLS ----------------------
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: BIGQUERY_TOOLS,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const startTime = Date.now();
  
  try {
    if (!request.params.arguments) {
      throw new McpError(ErrorCode.InvalidParams, "Tool arguments are required");
    }

    log('info', 'Tool call received', { 
      tool: request.params.name,
      arguments: request.params.arguments 
    });

    let result;
    switch (request.params.name) {
      case "execute_query":
        result = await toolHandlers.execute_query(request.params.arguments.query as string);
        break;
      case "list_tables":
        result = await toolHandlers.list_tables();
        break;
      case "describe_table":
        result = await toolHandlers.describe_table(request.params.arguments.table_name as string);
        break;
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${request.params.name}`);
    }
    
    const duration = Date.now() - startTime;
    log('info', 'Tool call completed', { 
      tool: request.params.name, 
      duration: `${duration}ms`
    });
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    log('error', 'Tool call failed', {
      tool: request.params.name,
      duration: `${duration}ms`,
      error: error instanceof Error ? error.message : String(error)
    });
    
    if (error instanceof McpError) {
      throw error;
    }
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString()
        }, null, 2)
      }]
    };
  }
});

// ---------------------- RESOURCES ----------------------
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: BIGQUERY_RESOURCES,
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  
  const handler = resourceHandlers[uri as keyof typeof resourceHandlers];
  if (!handler) {
    throw new McpError(ErrorCode.InvalidRequest, `Unknown resource: ${uri}`);
  }

  const content = handler();
  return {
    contents: [
      {
        uri,
        mimeType: "text/plain",
        text: content
      }
    ]
  };
});

// ---------------------- PROMPTS ----------------------
server.setRequestHandler(ListPromptsRequestSchema, async () => ({
  prompts: BIGQUERY_PROMPTS,
}));

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    const promptResult = generatePromptMessage(name, args || {});
    return {
      description: `Generated prompt for ${name}`,
      ...promptResult
    };
  } catch (error) {
    log('error', 'Prompt generation failed', {
      prompt: name,
      arguments: args,
      error: error instanceof Error ? error.message : String(error)
    });
    
    throw new McpError(
      ErrorCode.InvalidRequest, 
      error instanceof Error ? error.message : String(error)
    );
  }
});

// ---------------------- SERVER RUNNER ----------------------
async function runServer(): Promise<void> {
  try {
    console.error('[INFO] Starting BigQuery MCP Server...');
    initializeBigQuery();
    
    const transport = new StdioServerTransport();
    await server.connect(transport);
    
    log('info', 'BigQuery MCP Server running on stdio');
    
    process.on('SIGINT', () => {
      log('info', 'Shutting down gracefully');
      process.exit(0);
    });
    
    process.on('SIGTERM', () => {
      log('info', 'Shutting down gracefully');
      process.exit(0);
    });
    
  } catch (error) {
    log('error', 'Failed to start server', {
      error: error instanceof Error ? error.message : String(error)
    });
    process.exit(1);
  }
}

runServer().catch((error) => {
  console.error(`[FATAL] ${error}`);
  process.exit(1);
});
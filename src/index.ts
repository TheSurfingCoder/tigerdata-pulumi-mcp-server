#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { PulumiServer } from './server.js';

async function main() {
  const transport = new StdioServerTransport();

  const server = new Server({
    name: 'tigerdata-pulumi-mcp-server',
    version: '1.0.0'
  });

  // First, register the capabilities
  server.registerCapabilities({
    tools: {}
  });

  const pulumiServer = new PulumiServer();

  // Then set up the request handlers
  server.setRequestHandler(pulumiServer.listToolsSchema, pulumiServer.handleListTools.bind(pulumiServer));
  server.setRequestHandler(pulumiServer.callToolSchema, pulumiServer.handleCallTool.bind(pulumiServer));

  await server.connect(transport);
}

main().catch((error) => {
  console.error('MCP Server failed to start:', error);
  process.exit(1);
});


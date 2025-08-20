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

  const pulumiServer = new PulumiServer();

  server.setRequestHandler(pulumiServer.listToolsSchema, pulumiServer.handleListTools.bind(pulumiServer));
  server.setRequestHandler(pulumiServer.callToolSchema, pulumiServer.handleCallTool.bind(pulumiServer));

  await server.connect(transport);
}

main().catch((error) => {
  process.exit(1);
});


import { config as dotenvConfig } from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { CallToolRequest, ListToolsRequest, CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { createTimescaleServiceWithPulumi, createTimescaleServicesWithPulumi, deleteTimescaleServiceWithPulumi, listTimescaleServicesWithPulumi } from './pulumi-client.js';

// Prefer DOTENV_PATH if set, otherwise fallback to local .env
const dotenvPath = process.env.DOTENV_PATH;
if (dotenvPath && fs.existsSync(dotenvPath)) {
  dotenvConfig({ path: dotenvPath });
} else {
  dotenvConfig();
}

export class PulumiServer {
  // Schemas for request handlers
  public listToolsSchema = ListToolsRequestSchema;
  public callToolSchema = CallToolRequestSchema;

  async handleListTools(request: ListToolsRequest) {
    return {
      tools: [
        {
          name: 'timescale_create_service',
          description: 'Create a new TimescaleDB service using Pulumi',
          inputSchema: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Service name' },
              milliCpu: { type: 'number', description: 'Milli CPU units' },
              memoryGb: { type: 'number', description: 'Memory in GB' },
              regionCode: { 
                type: 'string', 
                description: 'Cloud region code (e.g., us-east-1, us-west-2, eu-west-1)' 
              },
              stackName: { type: 'string', description: 'Pulumi stack name (optional, defaults to dev)' }
            },
            required: ['name', 'milliCpu', 'memoryGb', 'regionCode']
          }
        },
        {
          name: 'timescale_create_services',
          description: 'Create multiple TimescaleDB services using Pulumi',
          inputSchema: {
            type: 'object',
            properties: {
              services: { 
                type: 'array', 
                description: 'Array of service configurations',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string', description: 'Service name' },
                    milliCpu: { type: 'number', description: 'Milli CPU units' },
                    memoryGb: { type: 'number', description: 'Memory in GB' },
                    regionCode: { type: 'string', description: 'Cloud region code' }
                  },
                  required: ['name', 'milliCpu', 'memoryGb', 'regionCode']
                }
              },
              stackName: { type: 'string', description: 'Pulumi stack name (optional, defaults to dev)' }
            },
            required: ['services']
          }
        },
        {
          name: 'timescale_delete_service',
          description: 'Delete a TimescaleDB service using Pulumi',
          inputSchema: {
            type: 'object',
            properties: {
              serviceName: { 
                type: 'string', 
                description: 'Name of the service to delete' 
              },
              stackName: { 
                type: 'string', 
                description: 'Pulumi stack name (optional, defaults to dev)' 
              }
            },
            required: ['serviceName']
          }
        },
        {
          name: 'timescale_list_services',
          description: 'List all TimescaleDB services in a stack',
          inputSchema: {
            type: 'object',
            properties: {
              stackName: {
                type: 'string',
                description: 'Pulumi stack name (optional, defaults to dev)'
              }
            }
          }
        },
      ],
    };
  }

  async handleCallTool(request: CallToolRequest) {
    const { name, arguments: args } = request.params;

    if (!args) {
      throw new Error('Arguments are required');
    }

    try {
      switch (name) {
        case 'timescale_create_service':
          return await createTimescaleServiceWithPulumi(args);
        case 'timescale_create_services':
          return await createTimescaleServicesWithPulumi(args);
        case 'timescale_delete_service': {
          const listResult = await listTimescaleServicesWithPulumi(args);
          const { services } = listResult;
          const serviceName = args.serviceName;
          const found = services.some((s: any) => s.name === serviceName);
          if (!found) {
            return {
              content: [
                {
                  type: 'text',
                  text: `Service '${serviceName}' not found. Here are your current services:\n` + JSON.stringify(services, null, 2)
                }
              ]
            };
          }
          const deleteResult = await deleteTimescaleServiceWithPulumi(args);
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(deleteResult, null, 2)
              }
            ]
          };
        }
        case 'timescale_list_services': {
          const result = await listTimescaleServicesWithPulumi(args);
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result, null, 2)
              }
            ]
          };
        }
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      throw new Error(`Tool execution failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

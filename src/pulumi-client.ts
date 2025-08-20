// src/pulumi-client.ts

import * as path from 'path';
import { fileURLToPath } from 'url';
import * as pulumi from '@pulumi/pulumi/automation/index.js';



/**
 * Runs the Pulumi program to create a TimescaleDB service.
 * @param args - Service creation arguments (name, milliCpu, memoryGb, regionCode, etc.)
 */
export async function createTimescaleServiceWithPulumi(args: Record<string, any>) {
  // Validate and fix region code format
  if (args.regionCode) {
    if (args.regionCode.startsWith('aws-')) {
      args.regionCode = args.regionCode.replace('aws-', '');
    }
  }

  // ESM-compatible __dirname
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const projectDir = process.env.PULUMI_PROJECT_PATH || path.resolve(__dirname, '../../infra');
  const stackName = args.stackName || 'dev'; // Allow stack to be configurable

  try {
    // Select or create the stack
    const stack = await pulumi.LocalWorkspace.createOrSelectStack({
      stackName,
      workDir: projectDir,
    });

    // Read current 'services' config
    let currentServices: any[] = [];
    try {
      const configValue = await stack.getConfig('services');
      if (configValue && configValue.value) {
        currentServices = JSON.parse(configValue.value);
      }
    } catch (e) {
      // If config doesn't exist, start with empty array
      currentServices = [];
    }

    // Prepare the new service (exclude stackName)
    const { stackName: _omit, ...serviceConfig } = args;

    // Append the new service
    currentServices.push(serviceConfig);

    // Set the updated services array as config
    await stack.setConfig('services', { value: JSON.stringify(currentServices) });

    // Deploy the stack
    const upRes = await stack.up();
    return upRes.outputs;
  } catch (error) {
    throw new Error(`Pulumi stack operation failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function createTimescaleServicesWithPulumi(args: Record<string, any>) {
  // Validate region codes for all services
  if (args.services) {
    args.services.forEach((service: any) => {
      if (service.regionCode && service.regionCode.startsWith('aws-')) {
        service.regionCode = service.regionCode.replace('aws-', '');

      }
    });
  }

  // ESM-compatible __dirname
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const projectDir = process.env.PULUMI_PROJECT_PATH || path.resolve(__dirname, '../../infra');
  const stackName = args.stackName || 'dev';

  try {
    // Select or create the stack
    const stack = await pulumi.LocalWorkspace.createOrSelectStack({
      stackName,
      workDir: projectDir,
    });

    // Read current 'services' config (for potential merging if needed)
    let currentServices: any[] = [];
    try {
      const configValue = await stack.getConfig('services');
      if (configValue && configValue.value) {
        currentServices = JSON.parse(configValue.value);
      }
    } catch (e) {
      // If config doesn't exist, start with empty array
      currentServices = [];
    }

    // Prepare the new services (exclude stackName)
    const { stackName: _omit, ...servicesConfig } = args;

    // Replace the entire services array with the new services
    // (You could also merge with existing services if desired)
    const updatedServices = servicesConfig.services || [];

    // Set the updated services array as config
    await stack.setConfig('services', { value: JSON.stringify(updatedServices) });

    // Deploy the stack
    const upRes = await stack.up();
    return upRes.outputs;
  } catch (error) {
    throw new Error(`Pulumi stack operation failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function deleteTimescaleServiceWithPulumi(args: Record<string, any>) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const projectDir = process.env.PULUMI_PROJECT_PATH || path.resolve(__dirname, '../../infra');
  const stackName = args.stackName || 'dev';

  try {
    const stack = await pulumi.LocalWorkspace.createOrSelectStack({
      stackName,
      workDir: projectDir,
    });

    // Read current 'services' config
    let currentServices: any[] = [];
    try {
      const configValue = await stack.getConfig('services');
      if (configValue && configValue.value) {
        currentServices = JSON.parse(configValue.value);
      }
    } catch (e) {
      throw new Error('No services found to delete');
    }

    // Find and remove the service by name
    const serviceName = args.serviceName;
    const updatedServices = currentServices.filter(service => service.name !== serviceName);

    if (updatedServices.length === currentServices.length) {
      throw new Error(`Service '${serviceName}' not found`);
    }

    // Set the updated services array as config
    await stack.setConfig('services', { value: JSON.stringify(updatedServices) });

    // Deploy the stack (this will remove the service)
    const upRes = await stack.up();
    return { 
      success: true, 
      deletedService: serviceName,
      remainingServices: updatedServices.length 
    };
  } catch (error) {
    throw new Error(`Pulumi stack operation failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function listTimescaleServicesWithPulumi(args: Record<string, any>) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const projectDir = process.env.PULUMI_PROJECT_PATH || path.resolve(__dirname, '../../infra');
  const stackName = args.stackName || 'dev';
  try {
    const stack = await pulumi.LocalWorkspace.createOrSelectStack({
      stackName,
      workDir: projectDir,
    });

    let services: any[] = [];
    try {
      const configValue = await stack.getConfig('services');
      if (configValue && configValue.value) {
        services = JSON.parse(configValue.value);
      }
    } catch (e) {
      services = [];
    }
    return { stackName, services };
  } catch (error) {
    throw new Error(`Pulumi stack operation failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}


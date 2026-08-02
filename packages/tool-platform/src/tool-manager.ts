import { ITenantContext, MetaOSError } from '@metaos/core';

export interface IToolDefinition {
  toolId: string;
  name: string;
  description: string;
  requiredRole?: string;
  execute: (context: ITenantContext, args: Record<string, unknown>) => Promise<unknown>;
}

export class ToolPlatformManager {
  private static tools: Map<string, IToolDefinition> = new Map();

  public static registerTool(tool: IToolDefinition): void {
    this.tools.set(tool.toolId, tool);
  }

  public static async executeTool(context: ITenantContext, toolId: string, args: Record<string, unknown>): Promise<unknown> {
    const tool = this.tools.get(toolId);
    if (!tool) {
      throw new MetaOSError(`Tool Execution Error: Tool '${toolId}' not registered`, 'TOOL_NOT_FOUND', 404);
    }

    return tool.execute(context, args);
  }

  public static listTools(): Omit<IToolDefinition, 'execute'>[] {
    return Array.from(this.tools.values()).map(({ toolId, name, description, requiredRole }) => ({
      toolId,
      name,
      description,
      requiredRole
    }));
  }
}

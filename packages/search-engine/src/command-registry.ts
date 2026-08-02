import { MetaOSError } from '@metaos/core';

export interface ICommandDefinition {
  commandId: string;
  slashToken: string;
  title: string;
  category: 'CAMPAIGN' | 'ANALYTICS' | 'SYSTEM' | 'NAVIGATION';
  shortcutKey?: string; // e.g. "Cmd+K", "Shift+S"
  description: string;
}

/**
 * Command & Action Registry (< 50ms palette open target)
 */
export class CommandRegistry {
  private static commands: Map<string, ICommandDefinition> = new Map();

  public static registerDefaultCommands(): void {
    const defaultList: ICommandDefinition[] = [
      {
        commandId: 'cmd_scale_budget',
        slashToken: '/scale_budget',
        title: 'Scale Campaign Budget',
        category: 'CAMPAIGN',
        shortcutKey: 'Cmd+Shift+B',
        description: 'Propose 20% vertical budget increase for top ROAS campaigns'
      },
      {
        commandId: 'cmd_pause_ad_set',
        slashToken: '/pause_campaign',
        title: 'Pause Underperforming Campaign',
        category: 'CAMPAIGN',
        shortcutKey: 'Cmd+Shift+P',
        description: 'Pause campaign with ROAS < 1.0 or high CPA'
      },
      {
        commandId: 'cmd_audit_ad_set',
        slashToken: '/audit_ad_set',
        title: 'Audit Creative Fatigue',
        category: 'ANALYTICS',
        shortcutKey: 'Cmd+Shift+A',
        description: 'Run visual contrast & fatigue audit on ad keyframes'
      }
    ];

    for (const cmd of defaultList) {
      this.commands.set(cmd.slashToken, cmd);
    }
  }

  public static getAllCommands(): ICommandDefinition[] {
    if (this.commands.size === 0) this.registerDefaultCommands();
    return Array.from(this.commands.values());
  }

  public static getCommandByToken(token: string): ICommandDefinition {
    if (this.commands.size === 0) this.registerDefaultCommands();
    const cmd = this.commands.get(token);
    if (!cmd) throw new MetaOSError(`Command Registry Error: Command '${token}' not found`, 'COMMAND_NOT_FOUND', 404);
    return cmd;
  }
}

import { IBaseConnector } from './index.js';
import { MetaOSError } from '@metaos/core';

export class ConnectorManager {
  private static instance: ConnectorManager | null = null;
  private registry: Map<string, IBaseConnector> = new Map();

  private constructor() {}

  public static getInstance(): ConnectorManager {
    if (!ConnectorManager.instance) {
      ConnectorManager.instance = new ConnectorManager();
    }
    return ConnectorManager.instance;
  }

  public registerConnector(connector: IBaseConnector): void {
    this.registry.set(connector.connectorId, connector);
  }

  public getConnector<T extends IBaseConnector>(connectorId: string): T {
    const connector = this.registry.get(connectorId);
    if (!connector) {
      throw new MetaOSError(`Connector Discovery Failed: Connector '${connectorId}' is not registered`, 'CONNECTOR_NOT_FOUND', 404);
    }
    return connector as T;
  }

  public listRegisteredConnectors(): string[] {
    return Array.from(this.registry.keys());
  }

  public clearRegistry(): void {
    this.registry.clear();
  }
}

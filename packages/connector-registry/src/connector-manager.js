import { MetaOSError } from '@metaos/core';
export class ConnectorManager {
    static instance = null;
    registry = new Map();
    constructor() { }
    static getInstance() {
        if (!ConnectorManager.instance) {
            ConnectorManager.instance = new ConnectorManager();
        }
        return ConnectorManager.instance;
    }
    registerConnector(connector) {
        this.registry.set(connector.connectorId, connector);
    }
    getConnector(connectorId) {
        const connector = this.registry.get(connectorId);
        if (!connector) {
            throw new MetaOSError(`Connector Discovery Failed: Connector '${connectorId}' is not registered`, 'CONNECTOR_NOT_FOUND', 404);
        }
        return connector;
    }
    listRegisteredConnectors() {
        return Array.from(this.registry.keys());
    }
    clearRegistry() {
        this.registry.clear();
    }
}
//# sourceMappingURL=connector-manager.js.map
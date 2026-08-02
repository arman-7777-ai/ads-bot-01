import { IBaseConnector } from './index.js';
export declare class ConnectorManager {
    private static instance;
    private registry;
    private constructor();
    static getInstance(): ConnectorManager;
    registerConnector(connector: IBaseConnector): void;
    getConnector<T extends IBaseConnector>(connectorId: string): T;
    listRegisteredConnectors(): string[];
    clearRegistry(): void;
}
//# sourceMappingURL=connector-manager.d.ts.map
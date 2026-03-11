export interface IAuditLog {
  id: number;
  userId: number;
  action: string;
  entity: string;
  entityId?: number;
  details?: string;
  ipAddress?: string;
  systemId?: number;
  createdAt: Date;
}

import type { BaseDto } from "./common";

export interface ActionLogDto extends BaseDto {
  actorCode?: string;
  actorName: string;
  actionType: string;
  entityType: string;
  entityId: string;
  description: string;
  dataBefore?: Record<string, unknown>;
  dataAfter?: Record<string, unknown>;
}

export interface ActionLogFilterDto {
  actorCode?: string;
  actorName?: string;
  actionType?: string;
  entityType?: string;
  entityId?: string;
}

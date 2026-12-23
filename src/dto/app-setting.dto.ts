import type { BaseDto } from "./common";

export interface AppSettingDto extends BaseDto {
  settingKey: string;
  tab: string;
  fieldType: string;
  value?: string;
}

export interface CreateAppSettingDto {
  settingKey: string;
  tab: string;
  fieldType: string;
  value?: string;
}

export interface FilterAppSettingDto {
  settingKey?: string;
  tab?: string;
  isDeleted?: boolean;
}

import type { BaseDto } from "./common";

export interface RoleDto extends BaseDto {
  code: string;
  name: string;
  description?: string;
  permissionKeys?: string;
  apiAllowPaths?: string;
  apiDenyPaths?: string;
}

export interface CreateRoleDto {
  code: string;
  name: string;
  description?: string;
  permissionKeys?: string;
  apiAllowPaths?: string;
  apiDenyPaths?: string;
}

export interface UpdateRoleDto extends Partial<CreateRoleDto> {
  id: string;
}

export interface FilterRoleDto {
  code?: string;
  name?: string;
  isDeleted?: boolean;
}

export interface RoleSelectBoxDto {
  id: string;
  code: string;
  name: string;
  label: string;
  value: string;
}

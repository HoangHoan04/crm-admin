import type { BaseDto } from "./common";
import type { RoleDto } from "./role.dto";

export interface EmployeeUserDto {
  id: string;
  username?: string;
  isActive?: boolean;
  isAdmin?: boolean;
  isDeleted?: boolean;
}

export interface EmployeeDto extends BaseDto {
  code: string;
  fullName: string;
  gender: string;
  birthday?: string;
  email?: string;
  phone?: string;
  description?: string;
  avatarUrl?: string;
  roleIds?: string[];
  roles?: RoleDto[];
  user?: EmployeeUserDto | null;
}

export interface CreateEmployeeDto {
  code: string;
  fullName: string;
  gender: string;
  birthday?: string;
  email?: string;
  phone?: string;
  description?: string;
  avatar?: { fileName: string; fileUrl: string }[];
  roleIds: string[];
}

export interface UpdateEmployeeDto extends Partial<CreateEmployeeDto> {
  id: string;
}

export interface FilterEmployeeDto {
  code?: string;
  name?: string;
  phone?: string;
  roleId?: string;
  gender?: string;
  isDeleted?: boolean;
}

export interface EmployeeSelectBoxDto {
  id: string;
  code?: string;
  fullName?: string;
  name?: string;
  label: string;
  value: string;
}

export interface ChangePasswordDto {
  newPassword: string;
  confirmPassword: string;
}

import type { BaseDto } from ".";

export interface LoginReq {
  username: string;
  password: string;
  recaptchaToken?: string;
}

export interface RefreshTokenReq {
  refreshToken: string;
}

export interface UserRoleDto {
  id: string;
  code: string;
  name: string;
}

export interface UserSessionDto {
  id: string;
  username: string;
  fullName?: string;
  gender?: string;
  avatar?: string;
  isAdmin: boolean;
  employeeId?: string | null;
  /** Có giá trị khi là tài khoản nhà phân phối: chỉ vào được cổng. */
  customerId?: string | null;
  employeeCode?: string | null;
  roles?: UserRoleDto[];
  permissions?: string[];
  pathWebs?: string[];
  mustChangePassword?: boolean;
}

export interface UserLogInResponseDto {
  user: UserSessionDto;
  accessToken: string;
  refreshToken: string;
  message?: string;
}

export interface RefreshTokenResponseDto {
  accessToken: string;
  refreshToken: string;
  message?: string;
}

export interface UserInfoResponseDto {
  user: UserSessionDto;
  message?: string;
}

export interface UpdatePasswordReq {
  currentPassword: string;
  newPassword: string;
}

export interface UserInfoDto extends BaseDto {
  username: string;
  fullName: string;
  isAdmin: boolean;
  isActive: boolean;
}

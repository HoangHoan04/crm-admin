import type {
  LoginReq,
  RefreshTokenReq,
  RefreshTokenResponseDto,
  UpdatePasswordReq,
  UserInfoResponseDto,
  UserLogInResponseDto,
} from "@/dto/auth.dto";
import rootApiService from "./api.service";
import { API_ENDPOINTS } from "./endpoint";

export const authService = {
  ensureTokenId: async (): Promise<string> => {
    const existing = rootApiService.getTokenId();
    if (existing) return existing;
    const tokenId = await rootApiService.fetchTokenId();
    rootApiService.setTokenId(tokenId);
    return tokenId;
  },

  login: async (data: LoginReq): Promise<UserLogInResponseDto> => {
    await authService.ensureTokenId();
    const response = await rootApiService.post<UserLogInResponseDto>(
      API_ENDPOINTS.AUTH.LOGIN,
      data,
    );
    return response;
  },

  refreshToken: async (
    data: RefreshTokenReq,
  ): Promise<RefreshTokenResponseDto> => {
    const response = await rootApiService.post<RefreshTokenResponseDto>(
      API_ENDPOINTS.AUTH.REFRESH_TOKEN,
      data,
    );
    return response;
  },

  getUserInfo: async (): Promise<UserInfoResponseDto> => {
    const response = await rootApiService.post<UserInfoResponseDto>(
      API_ENDPOINTS.AUTH.GET_INFO_USER,
    );
    return response;
  },

  logout: async (): Promise<{ message: string }> => {
    const response = await rootApiService.post<{ message: string }>(
      API_ENDPOINTS.AUTH.LOGOUT,
    );
    return response;
  },

  updatePassword: async (
    data: UpdatePasswordReq,
  ): Promise<{ message: string }> => {
    const response = await rootApiService.post<{ message: string }>(
      API_ENDPOINTS.AUTH.UPDATE_PASSWORD,
      data,
    );
    return response;
  },
};

import { ROUTES } from "@/common/constants/routes";
import type { LoginReq, UserSessionDto } from "@/dto/auth.dto";
import { authService } from "@/services";
import { tokenCache } from "@/utils";
import { create } from "zustand";

const LOGIN_PATH = ROUTES.AUTH.LOGIN.path;
const HOME_PATH = ROUTES.MAIN.HOME.path;

interface AuthState {
  user: UserSessionDto | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (credentials: LoginReq) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserInfo: () => Promise<void>;
  initAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (credentials) => {
    set({ isLoading: true });
    try {
      await authService.ensureTokenId();
      const response = await authService.login(credentials);
      tokenCache.setAuthData(
        response.accessToken,
        response.refreshToken,
        response.user,
        tokenCache.getTokenId(),
      );
      set({ user: response.user, isAuthenticated: true });
      window.location.href = HOME_PATH;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Lỗi khi gọi API logout:", error);
    } finally {
      tokenCache.clear();
      set({ user: null, isAuthenticated: false });
      window.location.href = LOGIN_PATH;
    }
  },

  refreshUserInfo: async () => {
    try {
      const response = await authService.getUserInfo();
      set({ user: response.user, isAuthenticated: true });
      tokenCache.setUser(response.user);
    } catch {
      get().logout();
    }
  },

  initAuth: async () => {
    set({ isLoading: true });

    try {
      await authService.ensureTokenId();
      const token = tokenCache.getAccessToken();

      if (token) {
        const response = await authService.getUserInfo();
        set({ user: response.user, isAuthenticated: true });
        tokenCache.setUser(response.user);
        if (window.location.pathname === LOGIN_PATH) {
          window.location.href = HOME_PATH;
        }
      } else {
        set({ user: null, isAuthenticated: false });
      }
    } catch (error) {
      const hadToken = !!tokenCache.getAccessToken();
      tokenCache.clear();
      set({ user: null, isAuthenticated: false });
      if (window.location.pathname !== LOGIN_PATH && hadToken) {
        window.location.href = LOGIN_PATH;
      }
      console.error("initAuth failed:", error);
    } finally {
      set({ isLoading: false });
    }
  },
}));

export const useUser = () => useAuthStore((s) => s.user);
export const useIsAuthenticated = () => useAuthStore((s) => s.isAuthenticated);
export const useIsAuthLoading = () => useAuthStore((s) => s.isLoading);

export const useHasPermission = (permission?: string) => {
  const user = useUser();
  if (!permission) return true;
  if (!user) return false;
  if (user.isAdmin) return true;
  return user.permissions?.includes(permission) ?? false;
};

import Cookies from "js-cookie";

interface TokenData {
  accessToken: string | null;
  refreshToken: string | null;
  tokenId: string | null;
  user: any | null;
}

const COOKIE_KEYS = {
  ACCESS_TOKEN: "token",
  REFRESH_TOKEN: "refresh_token",
  TOKEN_ID: "token_id",
  USER: "user_data",
};

class TokenCache {
  private cache: TokenData = {
    accessToken: null,
    refreshToken: null,
    tokenId: null,
    user: null,
  };

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window === "undefined") return;
    try {
      this.cache.accessToken = Cookies.get(COOKIE_KEYS.ACCESS_TOKEN) || null;
      this.cache.refreshToken = Cookies.get(COOKIE_KEYS.REFRESH_TOKEN) || null;
      this.cache.tokenId = Cookies.get(COOKIE_KEYS.TOKEN_ID) || null;
      const userStr = Cookies.get(COOKIE_KEYS.USER);
      this.cache.user =
        userStr && userStr !== "undefined" && userStr !== "null"
          ? JSON.parse(userStr)
          : null;
    } catch (error) {
      this.clear();
      console.error("Failed to load tokens from cookies:", error);
    }
  }

  setAuthData(
    accessToken: string,
    refreshToken: string,
    user: any,
    tokenId?: string | null,
  ): void {
    try {
      this.cache.accessToken = accessToken;
      this.cache.refreshToken = refreshToken;
      this.cache.user = user;
      if (tokenId) {
        this.cache.tokenId = tokenId;
      }

      Cookies.set(COOKIE_KEYS.ACCESS_TOKEN, accessToken, { expires: 1 });
      Cookies.set(COOKIE_KEYS.REFRESH_TOKEN, refreshToken, { expires: 7 });
      Cookies.set(COOKIE_KEYS.USER, JSON.stringify(user), { expires: 1 });
      if (tokenId) {
        Cookies.set(COOKIE_KEYS.TOKEN_ID, tokenId, { expires: 365 });
      }
    } catch (error) {
      console.error("Failed to set auth data in cookies:", error);
    }
  }

  setTokens(accessToken: string, refreshToken: string): void {
    this.cache.accessToken = accessToken;
    this.cache.refreshToken = refreshToken;
    Cookies.set(COOKIE_KEYS.ACCESS_TOKEN, accessToken, { expires: 1 });
    Cookies.set(COOKIE_KEYS.REFRESH_TOKEN, refreshToken, { expires: 7 });
  }

  setTokenId(tokenId: string): void {
    this.cache.tokenId = tokenId;
    Cookies.set(COOKIE_KEYS.TOKEN_ID, tokenId, { expires: 365 });
  }

  updateUser(user: any): void {
    this.cache.user = user;
    Cookies.set(COOKIE_KEYS.USER, JSON.stringify(user), { expires: 1 });
  }

  clear(): void {
    this.cache.accessToken = null;
    this.cache.refreshToken = null;
    this.cache.user = null;
    Cookies.remove(COOKIE_KEYS.ACCESS_TOKEN);
    Cookies.remove(COOKIE_KEYS.REFRESH_TOKEN);
    Cookies.remove(COOKIE_KEYS.USER);
    Cookies.remove(COOKIE_KEYS.TOKEN_ID);
    this.cache.tokenId = null;
  }

  getAccessToken(): string | null {
    return this.cache.accessToken;
  }

  getRefreshToken(): string | null {
    return this.cache.refreshToken;
  }

  getTokenId(): string | null {
    return this.cache.tokenId;
  }

  getUser(): any | null {
    return this.cache.user;
  }

  setUser(user: any): void {
    this.cache.user = user;
    this.updateUser(user);
  }

  isAuthenticated(): boolean {
    return !!this.cache.accessToken;
  }

  hasRefreshToken(): boolean {
    return !!this.cache.refreshToken;
  }
}

export const tokenCache = new TokenCache();
export default tokenCache;

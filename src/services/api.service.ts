import { EHttpHeaders } from "@/common/constants";
import { tokenCache } from "@/utils";
import { API_ENDPOINTS, API_ROUTES } from "./endpoint";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
interface RequestOptions {
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  skipAuthRetry?: boolean;
}

const handleTimeout = (timeout: number) =>
  new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Request timed out")), timeout),
  );

let isHandlingUnauthorized = false;
let refreshPromise: Promise<boolean> | null = null;

const parseErrorMessage = async (res: Response) => {
  const errorBody = await res.json().catch(async () => {
    const text = await res.text();
    return { message: text || res.statusText };
  });

  if (typeof errorBody?.message === "string" && errorBody.message) {
    return errorBody.message;
  }

  if (Array.isArray(errorBody?.message)) {
    return errorBody.message.join(", ");
  }

  return res.statusText || "Yêu cầu thất bại";
};

const parseTokenIdResponse = async (res: Response): Promise<string> => {
  const contentType = res.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const data = await res.json();
    if (typeof data === "string") return data;
    if (typeof data?.tokenId === "string") return data.tokenId;
    if (typeof data?.data === "string") return data.data;
    throw new Error("Không thể lấy tokenid từ máy chủ");
  }

  const text = (await res.text()).trim();
  if (text) return text.replace(/^"|"$/g, "");
  throw new Error("Không thể lấy tokenid từ máy chủ");
};

const fetchTokenIdFromApi = async (): Promise<string> => {
  const res = await fetch(
    `${API_ROUTES.BASE_URL}${API_ENDPOINTS.AUTH.GET_TOKEN_ID}`,
    {
      method: "GET",
      headers: API_ROUTES.HEADERS,
    },
  );

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }

  return parseTokenIdResponse(res);
};

const refreshAccessToken = async (): Promise<boolean> => {
  const refreshToken = tokenCache.getRefreshToken();
  const tokenId = tokenCache.getTokenId();

  if (!refreshToken || !tokenId) return false;

  try {
    const response = await fetch(
      `${API_ROUTES.BASE_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`,
      {
        method: "POST",
        headers: {
          ...API_ROUTES.HEADERS,
          [EHttpHeaders.TOKEN_ID]: tokenId,
        },
        body: JSON.stringify({ refreshToken }),
      },
    );

    if (!response.ok) return false;

    const data = await response.json();
    tokenCache.setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    return false;
  }
};

const handleUnauthorized = async () => {
  if (isHandlingUnauthorized) return;
  isHandlingUnauthorized = true;

  try {
    if (tokenCache.hasRefreshToken()) {
      const refreshed = await refreshAccessToken();
      if (refreshed) return;
    }

    try {
      await fetch(`${API_ROUTES.BASE_URL}${API_ENDPOINTS.AUTH.LOGOUT}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [EHttpHeaders.AUTHORIZATION]: `Bearer ${tokenCache.getAccessToken()}`,
          ...(tokenCache.getTokenId()
            ? { [EHttpHeaders.TOKEN_ID]: tokenCache.getTokenId()! }
            : {}),
        },
      });
    } catch {
      console.warn(
        "Đăng xuất không thành công, có thể do mạng hoặc token đã hết hạn",
      );
    }
  } finally {
    isHandlingUnauthorized = false;
    tokenCache.clear();
    window.location.href = "/login";
  }
};

const buildAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {};
  const token = tokenCache.getAccessToken();
  const tokenId = tokenCache.getTokenId();

  if (token) {
    headers[EHttpHeaders.AUTHORIZATION] = `Bearer ${token}`;
  }
  if (tokenId) {
    headers[EHttpHeaders.TOKEN_ID] = tokenId;
  }

  return headers;
};

const request = async <T>(
  url: string,
  method: HttpMethod,
  options: RequestOptions = {},
): Promise<T> => {
  const {
    headers = {},
    body,
    timeout = API_ROUTES.TIMEOUT,
    skipAuthRetry,
  } = options;

  const isFormData = body instanceof FormData;
  const requestHeaders: Record<string, string> = {
    ...buildAuthHeaders(),
    ...headers,
  };

  if (!isFormData) {
    Object.assign(requestHeaders, API_ROUTES.HEADERS);
  }

  const isAuthEndpoint =
    url === API_ENDPOINTS.AUTH.LOGIN ||
    url === API_ENDPOINTS.AUTH.REFRESH_TOKEN ||
    url === API_ENDPOINTS.AUTH.CORE_SESSION ||
    url === API_ENDPOINTS.AUTH.GET_TOKEN_ID;

  const executeFetch = async (): Promise<Response> =>
    fetch(`${API_ROUTES.BASE_URL}${url}`, {
      method,
      headers: requestHeaders,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    });

  const fetchPromise = executeFetch().then(async (res) => {
    if (res.status === 401 && !isAuthEndpoint && !skipAuthRetry) {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const refreshed = await refreshPromise;
      if (refreshed) {
        Object.assign(requestHeaders, buildAuthHeaders());
        const retryRes = await executeFetch();
        if (retryRes.ok) return retryRes.json() as Promise<T>;
        if (retryRes.status === 401) {
          await handleUnauthorized();
          throw new Error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
        }
        throw new Error(await parseErrorMessage(retryRes));
      }

      await handleUnauthorized();
      throw new Error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
    }

    if (res.status === 401) {
      const errorBody = await res.json().catch(() => ({}));
      throw new Error(
        errorBody?.message ||
          "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại",
      );
    }

    if (!res.ok) {
      throw new Error(await parseErrorMessage(res));
    }

    return res.json() as Promise<T>;
  });

  return Promise.race([fetchPromise, handleTimeout(timeout)]);
};

const rootApiService = {
  get: <T>(url: string, headers?: Record<string, string>) =>
    request<T>(url, "GET", { headers }),
  post: <T>(
    url: string,
    body?: any,
    headers?: Record<string, string>,
    timeout?: number,
  ) => request<T>(url, "POST", { body, headers, timeout }),
  put: <T>(url: string, body?: any, headers?: Record<string, string>) =>
    request<T>(url, "PUT", { body, headers }),
  patch: <T>(url: string, body?: any, headers?: Record<string, string>) =>
    request<T>(url, "PATCH", { body, headers }),
  delete: <T>(url: string, headers?: Record<string, string>) =>
    request<T>(url, "DELETE", { headers }),
  fetchTokenId: fetchTokenIdFromApi,
  getTokenId: () => tokenCache.getTokenId(),
  setTokenId: (tokenId: string) => tokenCache.setTokenId(tokenId),
};

export default rootApiService;

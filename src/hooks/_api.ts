import rootApiService from "@/services/api.service";
import { useQuery, type QueryKey } from "@tanstack/react-query";
import { useApiMutation } from "./_crud";

/** Hook gọn cho các màn CRM-07/08: phân trang, đọc, và thao tác có làm mới theo tiền tố đường dẫn. */
export type Paged<T> = { data: T[]; total: number };

export function usePaged<T>(
  url: string,
  params: { skip: number; take: number; where?: object },
  enabled = true,
) {
  const q = useQuery<Paged<T>>({
    queryKey: [url, params],
    queryFn: () => rootApiService.post(url, params),
    enabled,
  });
  return {
    data: q.data?.data ?? [],
    total: q.data?.total ?? 0,
    isLoading: q.isLoading,
    refetch: q.refetch,
  };
}

export function useGet<T>(url: string | null | undefined, enabled = true) {
  const q = useQuery<T>({
    queryKey: [url],
    queryFn: () => rootApiService.get(url!),
    enabled: Boolean(url) && enabled,
  });
  return { data: q.data, isLoading: q.isLoading, refetch: q.refetch };
}

type Method = "post" | "put" | "patch" | "delete";
export function useAct(
  invalidate: QueryKey[],
  onSuccess?: (res: any) => void,
  silent = false,
) {
  return useApiMutation(
    ({
      method,
      url,
      body,
      timeout,
    }: {
      method: Method;
      url: string;
      body?: unknown;
      /** Chỉ dùng cho việc phải chờ hệ thống ngoài (method "post"). */
      timeout?: number;
    }) =>
      method === "delete"
        ? rootApiService.delete<any>(url)
        : method === "post"
          ? rootApiService.post<any>(url, body ?? {}, undefined, timeout)
          : rootApiService[method]<any>(url, body ?? {}),
    { invalidate, silent, onSuccess: (res) => onSuccess?.(res) },
  );
}

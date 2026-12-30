import type { PageResponse, PaginationDto } from "@/dto";
import rootApiService from "@/services/api.service";
import { useToast } from "@/store/toastStore";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";

/**
 * Bộ hook CRUD dùng chung cho các màn hình CRM, theo đúng cách picksport viết từng hook:
 * phân trang (POST /pagination), chi tiết (GET /:id), select-box, tạo, sửa, bật/tắt, xóa mềm.
 */
export interface CrudEndpoints {
  ROOT: string;
  PAGINATION: string;
  SELECT_BOX?: string;
  CREATE: string;
  UPDATE: (id: string) => string;
  FIND_BY_ID: (id: string) => string;
  ACTIVATE?: (id: string) => string;
  DEACTIVATE?: (id: string) => string;
  DELETE?: (id: string) => string;
}

type ApiMessage<T = unknown> = { message?: string; data?: T };

export function useApiMutation<TVars, TRes extends ApiMessage = ApiMessage>(
  fn: (vars: TVars) => Promise<TRes>,
  options: {
    invalidate?: QueryKey[];
    successMessage?: string;
    /** Không hiện thông báo thành công khi kết quả đã thấy ngay trên màn hình. */
    silent?: boolean;
    onSuccess?: (res: TRes, vars: TVars) => void;
  } = {},
) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const m = useMutation({
    mutationFn: fn,
    onSuccess: (res, vars) => {
      (options.invalidate ?? []).forEach((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      );
      if (options.silent) return options.onSuccess?.(res, vars);
      showToast({
        type: "success",
        title: "Thành công",
        message:
          res?.message || options.successMessage || "Thao tác thành công",
        timeout: 3000,
      });
      options.onSuccess?.(res, vars);
    },
    onError: (error: Error) =>
      showToast({
        type: "error",
        title: "Lỗi",
        message: error?.message || "Có lỗi xảy ra",
        timeout: 4000,
      }),
  });
  return { mutate: m.mutateAsync, isLoading: m.isPending };
}

export function createCrudHooks<TItem, TFilter, TSave extends { id?: string }>(
  ep: CrudEndpoints,
) {
  const keys = [
    [ep.PAGINATION],
    [ep.ROOT],
    ...(ep.SELECT_BOX ? [[ep.SELECT_BOX]] : []),
  ];

  const usePagination = (params?: PaginationDto<TFilter>) => {
    const q = useQuery<PageResponse<TItem>>({
      queryKey: [ep.PAGINATION, params],
      queryFn: () => rootApiService.post(ep.PAGINATION, params || {}),
    });
    return {
      data: q.data?.data || [],
      total: q.data?.total || 0,
      isLoading: q.isLoading,
      refetch: q.refetch,
      error: q.error,
    };
  };

  const useDetail = (id?: string | null) => {
    const q = useQuery<{ message: string; data: TItem }>({
      queryKey: [ep.ROOT, id],
      queryFn: () => rootApiService.get(ep.FIND_BY_ID(id as string)),
      enabled: Boolean(id),
    });
    return {
      data: q.data?.data,
      isLoading: q.isLoading,
      refetch: q.refetch,
      error: q.error,
    };
  };

  const useSelectBox = <T = { label: string; value: string }>(
    url = ep.SELECT_BOX,
    enabled = true,
  ) => {
    const q = useQuery<T[]>({
      queryKey: [url],
      queryFn: () => rootApiService.get(url as string),
      enabled: Boolean(url) && enabled,
    });
    return { data: q.data || [], isLoading: q.isLoading, refetch: q.refetch };
  };

  const useCreate = (onDone?: (res: ApiMessage) => void) => {
    const { mutate, isLoading } = useApiMutation(
      (data: TSave) => rootApiService.post<ApiMessage>(ep.CREATE, data),
      { invalidate: keys, onSuccess: (res) => onDone?.(res) },
    );
    return { onCreate: mutate, isLoading };
  };

  const useUpdate = (onDone?: (res: ApiMessage) => void) => {
    const { mutate, isLoading } = useApiMutation(
      ({ id, ...data }: TSave) =>
        rootApiService.patch<ApiMessage>(ep.UPDATE(id as string), data),
      { invalidate: keys, onSuccess: (res) => onDone?.(res) },
    );
    return { onUpdate: mutate, isLoading };
  };

  const useSetActive = () => {
    const { mutate, isLoading } = useApiMutation(
      ({ id, isActive }: { id: string; isActive: boolean }) =>
        rootApiService.put<ApiMessage>(
          isActive ? ep.ACTIVATE!(id) : ep.DEACTIVATE!(id),
        ),
      { invalidate: keys },
    );
    return { onSetActive: mutate, isLoading };
  };

  const useRemove = (onDone?: () => void) => {
    const { mutate, isLoading } = useApiMutation(
      (id: string) => rootApiService.delete<ApiMessage>(ep.DELETE!(id)),
      { invalidate: keys, onSuccess: () => onDone?.() },
    );
    return { onRemove: mutate, isLoading };
  };

  return {
    keys,
    usePagination,
    useDetail,
    useSelectBox,
    useCreate,
    useUpdate,
    useSetActive,
    useRemove,
  };
}

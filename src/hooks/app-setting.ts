import type {
  AppSettingDto,
  CreateAppSettingDto,
  FilterAppSettingDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
} from "@/dto";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationAppSetting = (
  params?: PaginationDto<FilterAppSettingDto>,
) => {
  const { data, isLoading, refetch, error } = useQuery<
    PageResponse<AppSettingDto>
  >({
    queryKey: [API_ENDPOINTS.APP_SETTING.PAGINATION, params],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.APP_SETTING.PAGINATION, params || {}),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useAppSettingByTab = (tab: string) => {
  const { data, isLoading, refetch, error } = useQuery<AppSettingDto[]>({
    queryKey: [API_ENDPOINTS.APP_SETTING.BY_TAB(tab)],
    queryFn: async () => {
      const res = await rootApiService.get<{
        message: string;
        data: AppSettingDto[];
      }>(API_ENDPOINTS.APP_SETTING.BY_TAB(tab));
      return res.data || [];
    },
    enabled: Boolean(tab),
  });

  return {
    data: data || [],
    isLoading,
    refetch,
    error,
  };
};

export const useUpsertAppSetting = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpsertAppSetting, isPending: isLoading } = useMutation(
    {
      mutationFn: (data: Partial<CreateAppSettingDto>[]) =>
        rootApiService.post(
          API_ENDPOINTS.APP_SETTING.UPSERT,
          data,
        ) as Promise<SuccessResponse>,

      onSuccess: (res: SuccessResponse) => {
        queryClient.invalidateQueries({
          queryKey: [API_ENDPOINTS.APP_SETTING.ROOT],
        });
        showToast({
          type: "success",
          message: res.message || "Lưu cấu hình thành công",
          title: "Thành công",
          timeout: 3000,
        });
      },
      onError: (error: Error) => {
        showToast({
          type: "error",
          message: error?.message || "Có lỗi xảy ra",
          title: "Lỗi",
          timeout: 3000,
        });
      },
    },
  );

  return { onUpsert: onUpsertAppSetting, onUpsertAppSetting, isLoading };
};

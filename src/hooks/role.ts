import type {
  CreateRoleDto,
  FilterRoleDto,
  PageResponse,
  PaginationDto,
  RoleDto,
  RoleSelectBoxDto,
  SuccessResponse,
  UpdateRoleDto,
} from "@/dto";
import { useRouter } from "@/routes/hooks/use-router";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationRole = (params?: PaginationDto<FilterRoleDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<RoleDto>>({
    queryKey: [API_ENDPOINTS.ROLE.PAGINATION, params],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.ROLE.PAGINATION, params || {}),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useRoleDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{
    message: string;
    data: RoleDto;
  }>({
    queryKey: [API_ENDPOINTS.ROLE.ROOT, id],
    queryFn: async () => {
      if (!id) throw new Error("ID không hợp lệ");
      return rootApiService.get<{ message: string; data: RoleDto }>(
        API_ENDPOINTS.ROLE.FIND_BY_ID(id),
      );
    },
    enabled: Boolean(id),
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useRoleSelectBox = () => {
  const { data, isLoading, refetch, error } = useQuery<RoleSelectBoxDto[]>({
    queryKey: [API_ENDPOINTS.ROLE.SELECT_BOX],
    queryFn: () => rootApiService.get(API_ENDPOINTS.ROLE.SELECT_BOX),
  });

  return {
    data: data || [],
    isLoading,
    refetch,
    error,
  };
};

export const useCreateRole = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateRole, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateRoleDto) =>
      rootApiService.post(API_ENDPOINTS.ROLE.CREATE, data) as Promise<
        SuccessResponse<RoleDto>
      >,

    onSuccess: (res: SuccessResponse<RoleDto>) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.SELECT_BOX],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo vai trò thành công",
        title: "Thành công",
        timeout: 3000,
      });
      router.back();
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        message: error?.message || "Có lỗi xảy ra",
        title: "Lỗi",
        timeout: 3000,
      });
    },
  });

  return { onCreate: onCreateRole, onCreateRole, isLoading };
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateRole, isPending: isLoading } = useMutation({
    mutationFn: ({ id, ...data }: UpdateRoleDto) =>
      rootApiService.patch(API_ENDPOINTS.ROLE.UPDATE(id), data) as Promise<
        SuccessResponse<RoleDto>
      >,

    onSuccess: (res: SuccessResponse<RoleDto>) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.ROOT],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.SELECT_BOX],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật vai trò thành công",
        title: "Thành công",
        timeout: 3000,
      });
      router.back();
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        message: error?.message || "Có lỗi xảy ra",
        title: "Lỗi",
        timeout: 3000,
      });
    },
  });

  return { onUpdate: onUpdateRole, onUpdateRole, isLoading };
};

export const useDeactivateRole = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onDeactivateRole, isPending: isLoading } = useMutation({
    mutationFn: (id: string) =>
      rootApiService.put(
        API_ENDPOINTS.ROLE.DEACTIVATE(id),
      ) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.ROOT],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.SELECT_BOX],
      });
      showToast({
        type: "success",
        message: res.message || "Ngưng hoạt động vai trò thành công",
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
  });

  return { onDeactivate: onDeactivateRole, onDeactivateRole, isLoading };
};

export const useActivateRole = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onActivateRole, isPending: isLoading } = useMutation({
    mutationFn: (id: string) =>
      rootApiService.put(
        API_ENDPOINTS.ROLE.ACTIVATE(id),
      ) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.ROOT],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.SELECT_BOX],
      });
      showToast({
        type: "success",
        message: res.message || "Kích hoạt vai trò thành công",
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
  });

  return { onActivate: onActivateRole, onActivateRole, isLoading };
};

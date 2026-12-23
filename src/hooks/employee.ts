import type {
  ChangePasswordDto,
  CreateEmployeeDto,
  EmployeeDto,
  EmployeeSelectBoxDto,
  FilterEmployeeDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  UpdateEmployeeDto,
} from "@/dto";
import { useRouter } from "@/routes/hooks/use-router";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationEmployee = (
  params?: PaginationDto<FilterEmployeeDto>,
) => {
  const { data, isLoading, refetch, error } = useQuery<
    PageResponse<EmployeeDto>
  >({
    queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION, params],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.EMPLOYEE.PAGINATION, params || {}),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useEmployeeDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{
    message: string;
    data: EmployeeDto;
  }>({
    queryKey: [API_ENDPOINTS.EMPLOYEE.ROOT, id],
    queryFn: async () => {
      if (!id) throw new Error("ID không hợp lệ");
      return rootApiService.get<{ message: string; data: EmployeeDto }>(
        API_ENDPOINTS.EMPLOYEE.FIND_BY_ID(id),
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

export const useEmployeeSelectBox = () => {
  const { data, isLoading, refetch, error } = useQuery<EmployeeSelectBoxDto[]>({
    queryKey: [API_ENDPOINTS.EMPLOYEE.SELECT_BOX],
    queryFn: () => rootApiService.get(API_ENDPOINTS.EMPLOYEE.SELECT_BOX),
  });

  return {
    data: data || [],
    isLoading,
    refetch,
    error,
  };
};

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateEmployee, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateEmployeeDto) =>
      rootApiService.post(API_ENDPOINTS.EMPLOYEE.CREATE, data) as Promise<
        SuccessResponse<EmployeeDto>
      >,

    onSuccess: (res: SuccessResponse<EmployeeDto>) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.SELECT_BOX],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo nhân viên thành công",
        title: "Thành công",
        timeout: 3000,
      });
      const acc = (res as any)?.data;
      if (acc?.tempPassword)
        window.prompt(
          `Tài khoản ${acc.username} đã tạo. Sao chép mật khẩu tạm dưới đây và gửi riêng cho nhân viên; lần đầu đăng nhập phải đổi mật khẩu.`,
          acc.tempPassword,
        );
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

  return { onCreate: onCreateEmployee, onCreateEmployee, isLoading };
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateEmployee, isPending: isLoading } = useMutation({
    mutationFn: ({ id, ...data }: UpdateEmployeeDto) =>
      rootApiService.patch(API_ENDPOINTS.EMPLOYEE.UPDATE(id), data) as Promise<
        SuccessResponse<EmployeeDto>
      >,

    onSuccess: (res: SuccessResponse<EmployeeDto>) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.ROOT],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.SELECT_BOX],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật nhân viên thành công",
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

  return { onUpdate: onUpdateEmployee, onUpdateEmployee, isLoading };
};

export const useDeactivateEmployee = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onDeactivateEmployee, isPending: isLoading } =
    useMutation({
      mutationFn: (id: string) =>
        rootApiService.put(
          API_ENDPOINTS.EMPLOYEE.DEACTIVATE(id),
        ) as Promise<SuccessResponse>,

      onSuccess: (res: SuccessResponse) => {
        queryClient.invalidateQueries({
          queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION],
        });
        queryClient.invalidateQueries({
          queryKey: [API_ENDPOINTS.EMPLOYEE.ROOT],
        });
        queryClient.invalidateQueries({
          queryKey: [API_ENDPOINTS.EMPLOYEE.SELECT_BOX],
        });
        showToast({
          type: "success",
          message: res.message || "Ngưng hoạt động nhân viên thành công",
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

  return {
    onDeactivate: onDeactivateEmployee,
    onDeactivateEmployee,
    isLoading,
  };
};

export const useActivateEmployee = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onActivateEmployee, isPending: isLoading } = useMutation(
    {
      mutationFn: (id: string) =>
        rootApiService.put(
          API_ENDPOINTS.EMPLOYEE.ACTIVATE(id),
        ) as Promise<SuccessResponse>,

      onSuccess: (res: SuccessResponse) => {
        queryClient.invalidateQueries({
          queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION],
        });
        queryClient.invalidateQueries({
          queryKey: [API_ENDPOINTS.EMPLOYEE.ROOT],
        });
        queryClient.invalidateQueries({
          queryKey: [API_ENDPOINTS.EMPLOYEE.SELECT_BOX],
        });
        showToast({
          type: "success",
          message: res.message || "Kích hoạt nhân viên thành công",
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

  return { onActivate: onActivateEmployee, onActivateEmployee, isLoading };
};

export const useChangePasswordEmployee = () => {
  const { showToast } = useToast();

  const { mutateAsync: onChangePassword, isPending: isLoading } = useMutation({
    mutationFn: ({
      id,
      data,
      ...rest
    }: {
      id: string;
      data?: ChangePasswordDto;
      newPassword?: string;
      confirmPassword?: string;
    }) =>
      rootApiService.put(
        API_ENDPOINTS.EMPLOYEE.CHANGE_PASSWORD(id),
        data || rest,
      ) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      showToast({
        type: "success",
        message: res.message || "Đổi mật khẩu thành công",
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

  return { onChangePassword, isLoading };
};

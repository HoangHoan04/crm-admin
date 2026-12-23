import type {
  CreateResult,
  CustomerDto,
  CustomerFilterDto,
  DuplicateMatch,
  SaveContactDto,
  SaveCustomerDto,
  SelectOption,
} from "@/dto";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useQuery } from "@tanstack/react-query";
import { createCrudHooks, useApiMutation } from "./_crud";

const EP = API_ENDPOINTS.CUSTOMER;
export const customerHooks = createCrudHooks<
  CustomerDto,
  CustomerFilterDto,
  SaveCustomerDto
>(EP);

export const useCustomerOptions = (keyword?: string) => {
  const q = useQuery<SelectOption[]>({
    queryKey: [EP.SELECT_BOX, keyword],
    queryFn: () =>
      rootApiService.get(
        `${EP.SELECT_BOX}${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ""}`,
      ),
  });
  return { data: q.data || [], isLoading: q.isLoading };
};

export const useCheckDuplicate = (
  phone?: string,
  email?: string,
  taxCode?: string,
) => {
  const enabled = Boolean(
    (phone && phone.length >= 9) ||
    (email && email.includes("@")) ||
    (taxCode && taxCode.length >= 10),
  );
  const q = useQuery<DuplicateMatch[]>({
    queryKey: [EP.CHECK_DUPLICATE, phone, email, taxCode],
    queryFn: () =>
      rootApiService.post(EP.CHECK_DUPLICATE, { phone, email, taxCode }),
    enabled,
  });
  return { data: enabled ? q.data || [] : [], isLoading: q.isLoading };
};

export type CustomerCreateResponse = { message: string; data: CreateResult };

export const useChangeOwner = () =>
  useApiMutation(
    ({
      id,
      ownerEmployeeId,
      includeOpenOpportunities,
    }: {
      id: string;
      ownerEmployeeId: string;
      includeOpenOpportunities?: boolean;
    }) =>
      rootApiService.put<{ message: string }>(EP.CHANGE_OWNER(id), {
        ownerEmployeeId,
        includeOpenOpportunities,
      }),
    { invalidate: customerHooks.keys },
  );

export const useSaveContact = () =>
  useApiMutation(
    ({ customerId, id, ...data }: SaveContactDto & { customerId: string }) =>
      id
        ? rootApiService.patch<{ message: string }>(EP.CONTACT(id), data)
        : rootApiService.post<{ message: string }>(
            EP.ADD_CONTACT(customerId),
            data,
          ),
    { invalidate: customerHooks.keys },
  );

export const useRemoveContact = () =>
  useApiMutation(
    (id: string) => rootApiService.delete<{ message: string }>(EP.CONTACT(id)),
    {
      invalidate: customerHooks.keys,
    },
  );

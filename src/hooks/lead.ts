import type {
  ConvertLeadDto,
  LeadDto,
  LeadFilterDto,
  SaveLeadDto,
} from "@/dto";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { createCrudHooks, useApiMutation } from "./_crud";
import { customerHooks } from "./customer";
import { opportunityHooks } from "./opportunity";

const EP = API_ENDPOINTS.LEAD;
export const leadHooks = createCrudHooks<LeadDto, LeadFilterDto, SaveLeadDto>(
  EP,
);

type Msg = { message: string; data?: any };

/** Các thao tác chuyển trạng thái tiềm năng (NV-02). */
export const useLeadActions = () => {
  const invalidate = leadHooks.keys;
  const assign = useApiMutation(
    ({ id, ownerEmployeeId }: { id: string; ownerEmployeeId: string }) =>
      rootApiService.put<Msg>(EP.ASSIGN(id), { ownerEmployeeId }),
    { invalidate },
  );
  const contacted = useApiMutation(
    (id: string) => rootApiService.put<Msg>(EP.CONTACTED(id)),
    { invalidate },
  );
  const qualify = useApiMutation(
    (id: string) => rootApiService.put<Msg>(EP.QUALIFY(id)),
    { invalidate },
  );
  const nurture = useApiMutation(
    ({ id, nurtureUntil }: { id: string; nurtureUntil: string }) =>
      rootApiService.put<Msg>(EP.NURTURE(id), { nurtureUntil }),
    { invalidate },
  );
  const disqualify = useApiMutation(
    ({ id, reasonId }: { id: string; reasonId: string }) =>
      rootApiService.put<Msg>(EP.DISQUALIFY(id), { reasonId }),
    { invalidate },
  );
  const convert = useApiMutation(
    ({ id, ...data }: ConvertLeadDto & { id: string }) =>
      rootApiService.post<Msg>(EP.CONVERT(id), data),
    {
      invalidate: [
        ...invalidate,
        ...customerHooks.keys,
        ...opportunityHooks.keys,
      ],
    },
  );
  return { assign, contacted, qualify, nurture, disqualify, convert };
};

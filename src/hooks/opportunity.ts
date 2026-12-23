import type {
  ForecastResult,
  OpportunityDto,
  OpportunityFilterDto,
  SaveOpportunityDto,
} from "@/dto";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useQuery } from "@tanstack/react-query";
import { createCrudHooks, useApiMutation } from "./_crud";

const EP = API_ENDPOINTS.OPPORTUNITY;
export const opportunityHooks = createCrudHooks<
  OpportunityDto,
  OpportunityFilterDto,
  SaveOpportunityDto
>(EP);

type Msg = { message: string };

export const useForecast = (
  from: string,
  to: string,
  ownerEmployeeId?: string,
) => {
  const q = useQuery<ForecastResult>({
    queryKey: [EP.FORECAST, from, to, ownerEmployeeId],
    queryFn: () =>
      rootApiService.post(EP.FORECAST, {
        from,
        to,
        ownerEmployeeId: ownerEmployeeId || undefined,
      }),
  });
  return { data: q.data, isLoading: q.isLoading, refetch: q.refetch };
};

/** Thao tác trên cơ hội (NV-04): đổi giai đoạn, lùi ngày chốt, chốt thắng/thua, mở lại. */
export const useOpportunityActions = () => {
  const invalidate = [...opportunityHooks.keys, [EP.FORECAST]];
  const changeStage = useApiMutation(
    ({
      id,
      salesStageId,
      note,
    }: {
      id: string;
      salesStageId: string;
      note?: string;
    }) => rootApiService.put<Msg>(EP.STAGE(id), { salesStageId, note }),
    { invalidate },
  );
  const changeCloseDate = useApiMutation(
    ({
      id,
      expectedCloseDate,
      reason,
    }: {
      id: string;
      expectedCloseDate: string;
      reason: string;
    }) =>
      rootApiService.put<Msg>(EP.CLOSE_DATE(id), { expectedCloseDate, reason }),
    { invalidate },
  );
  const won = useApiMutation(
    ({ id, amount, note }: { id: string; amount?: number; note?: string }) =>
      rootApiService.put<Msg>(EP.WON(id), { amount, note }),
    { invalidate },
  );
  const lost = useApiMutation(
    ({
      id,
      reasonId,
      competitor,
      note,
    }: {
      id: string;
      reasonId: string;
      competitor?: string;
      note?: string;
    }) => rootApiService.put<Msg>(EP.LOST(id), { reasonId, competitor, note }),
    { invalidate },
  );
  const reopen = useApiMutation(
    ({
      id,
      salesStageId,
      reason,
    }: {
      id: string;
      salesStageId: string;
      reason: string;
    }) => rootApiService.put<Msg>(EP.REOPEN(id), { salesStageId, reason }),
    { invalidate },
  );
  return { changeStage, changeCloseDate, won, lost, reopen };
};

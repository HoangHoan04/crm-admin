import type {
  BusinessCalendarDto,
  CatalogFilterDto,
  SaveTicketDto,
  SlaPolicyDto,
  TicketDto,
  TicketFilterDto,
  TicketSummaryDto,
} from "@/dto";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useQuery } from "@tanstack/react-query";
import { createCrudHooks, useApiMutation } from "./_crud";

type Msg = { message: string; data?: any };
const EP = API_ENDPOINTS;

export const calendarHooks = createCrudHooks<
  BusinessCalendarDto,
  CatalogFilterDto,
  Partial<BusinessCalendarDto> & { id?: string }
>(EP.BUSINESS_CALENDAR);
export const useSaveHolidays = (id: string) =>
  useApiMutation(
    (holidays: { holidayDate: string; name: string }[]) =>
      rootApiService.put<Msg>(EP.BUSINESS_CALENDAR.HOLIDAYS(id), { holidays }),
    {
      invalidate: calendarHooks.keys,
    },
  );

export const useSlaPolicies = () => {
  const q = useQuery<SlaPolicyDto[]>({
    queryKey: [EP.SLA_POLICY.ROOT],
    queryFn: () => rootApiService.get(EP.SLA_POLICY.ROOT),
  });
  return { data: q.data || [], isLoading: q.isLoading };
};
export const useSaveSlaPolicy = () =>
  useApiMutation(
    ({ id, ...body }: Partial<SlaPolicyDto> & { id?: string }) =>
      id
        ? rootApiService.patch<Msg>(EP.SLA_POLICY.UPDATE(id), body)
        : rootApiService.post<Msg>(EP.SLA_POLICY.CREATE, body),
    { invalidate: [[EP.SLA_POLICY.ROOT]] },
  );

export const ticketHooks = createCrudHooks<
  TicketDto,
  TicketFilterDto,
  SaveTicketDto & { id?: string }
>(EP.TICKET);

export const useTicketSummary = () => {
  const q = useQuery<TicketSummaryDto>({
    queryKey: [EP.TICKET.SUMMARY],
    queryFn: () => rootApiService.get(EP.TICKET.SUMMARY),
  });
  return { data: q.data };
};

export const useTicketAction = () =>
  useApiMutation(
    ({ id, action, body }: { id: string; action: string; body?: unknown }) =>
      action === "comments"
        ? rootApiService.post<Msg>(EP.TICKET.COMMENTS(id), body)
        : rootApiService.put<Msg>(EP.TICKET.ACTION(id, action), body ?? {}),
    { invalidate: [...ticketHooks.keys, [EP.TICKET.SUMMARY]] },
  );

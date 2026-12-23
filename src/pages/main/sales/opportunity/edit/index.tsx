import LoadingScreen from "@/components/common/LoadingScreen";
import { opportunityHooks } from "@/hooks/opportunity";
import { useParams } from "react-router-dom";
import { OpportunityForm } from "../add";

export default function EditOpportunityPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = opportunityHooks.useDetail(id);
  if (isLoading || !data) return <LoadingScreen />;
  return <OpportunityForm initData={data} />;
}

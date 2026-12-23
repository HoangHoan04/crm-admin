import LoadingScreen from "@/components/common/LoadingScreen";
import { leadHooks } from "@/hooks/lead";
import { useParams } from "react-router-dom";
import { LeadForm } from "../add";

export default function EditLeadPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = leadHooks.useDetail(id);
  if (isLoading || !data) return <LoadingScreen />;
  return <LeadForm initData={data} />;
}

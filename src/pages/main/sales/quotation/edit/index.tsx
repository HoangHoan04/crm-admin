import LoadingScreen from "@/components/common/LoadingScreen";
import { quotationHooks } from "@/hooks/sales";
import { useParams } from "react-router-dom";
import { QuotationForm } from "../add";

export default function EditQuotationPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = quotationHooks.useDetail(id);
  if (isLoading || !data) return <LoadingScreen />;
  return <QuotationForm initData={data} />;
}

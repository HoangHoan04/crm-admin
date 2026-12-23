import LoadingScreen from "@/components/common/LoadingScreen";
import { priceListHooks } from "@/hooks/sales";
import { useParams } from "react-router-dom";
import { PriceListForm } from "../add";

export default function EditPriceListPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = priceListHooks.useDetail(id);
  if (isLoading || !data) return <LoadingScreen />;
  return <PriceListForm initData={data} />;
}

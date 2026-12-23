import LoadingScreen from "@/components/common/LoadingScreen";
import { orderHooks } from "@/hooks/sales";
import { useParams } from "react-router-dom";
import { OrderForm } from "../add";

export default function EditOrderPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = orderHooks.useDetail(id);
  if (isLoading || !data) return <LoadingScreen />;
  return <OrderForm initData={data} />;
}

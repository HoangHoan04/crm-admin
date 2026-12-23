import LoadingScreen from "@/components/common/LoadingScreen";
import { customerHooks } from "@/hooks/customer";
import { useParams } from "react-router-dom";
import { CustomerForm } from "../add";

export default function EditCustomerPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = customerHooks.useDetail(id);
  if (isLoading || !data) return <LoadingScreen />;
  return <CustomerForm initData={data} />;
}

import LoadingScreen from "@/components/common/LoadingScreen";
import { useEmployeeDetail, useUpdateEmployee } from "@/hooks/employee";
import { useParams } from "react-router-dom";
import AddEmployeePage from "../add";

function EditEmployeePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useEmployeeDetail(id);
  const { onUpdate, isLoading: isLoadingUpdate } = useUpdateEmployee();

  if (isLoading) return <LoadingScreen />;

  return (
    <AddEmployeePage
      isEdit
      isLoadingUpdate={isLoadingUpdate}
      title="Chỉnh sửa nhân viên"
      initData={data}
      handleUpdate={(values) => {
        if (!id) return;
        onUpdate({ ...values, id });
      }}
    />
  );
}

export default EditEmployeePage;

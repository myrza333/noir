import PageHead from "@/components/admin/PageHead";
import RequestsBoard from "@/components/admin/RequestsBoard";

export default function AdminRequestsPage() {
  return (
    <>
      <PageHead
        title="Заявки"
        description="Позвоните клиенту, договоритесь о времени и отметьте статус."
      />
      <RequestsBoard />
    </>
  );
}

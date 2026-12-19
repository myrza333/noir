import AddServiceButton from "@/components/admin/AddServiceButton";
import PageHead from "@/components/admin/PageHead";
import ServicesEditor from "@/components/admin/ServicesEditor";

export default function AdminServicesPage() {
  return (
    <>
      <PageHead
        title="Услуги"
        description="Названия, цены и длительность. Скрытые услуги не видны на сайте."
        actions={<AddServiceButton />}
      />
      <ServicesEditor />
    </>
  );
}

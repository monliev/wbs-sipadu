import { requirePimpinan } from "@/lib/auth-utils";
import { getPengaturan } from "@/lib/actions/admin-detail";
import AdminLayout from "@/components/admin/AdminLayout";
import PengaturanForm from "@/components/admin/PengaturanForm";

export default async function PengaturanPage() {
    // Pengaturan hanya dapat diakses oleh Pimpinan / Top Administrator
    await requirePimpinan();

    const data = await getPengaturan();

    return (
        <AdminLayout
            title="Pengaturan Sistem"
            subtitle="Konfigurasi integrasi API pihak ketiga dan otentikasi pengamanan aplikasi"
        >
            <PengaturanForm initialData={data} />
        </AdminLayout>
    );
}

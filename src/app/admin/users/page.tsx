import AdminLayout from "@/components/admin/AdminLayout";
import UserManagement from "@/components/admin/UserManagement";
import { requirePimpinan } from "@/lib/auth-utils";

export default async function AdminUsersPage() {
    // Extra guard at page level
    await requirePimpinan();

    return (
        <AdminLayout
            title="Manajemen Pengguna"
            subtitle="Atur hak akses dan otoritas personel sistem"
        >
            <UserManagement />
        </AdminLayout>
    );
}

import AdminLayout from "@/components/admin/AdminLayout";
import UserManagement from "@/components/admin/UserManagement";
import { requireAdmin } from "@/lib/auth-utils";

export default async function AdminUsersPage() {
    // Extra guard at page level
    await requireAdmin();

    return (
        <AdminLayout
            title="Manajemen Pengguna"
            subtitle="Atur hak akses dan otoritas personel sistem"
        >
            <UserManagement />
        </AdminLayout>
    );
}

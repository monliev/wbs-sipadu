import AdminReportList from "@/components/admin/AdminReportList";
import AdminLayout from "@/components/admin/AdminLayout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function AdminManagementPage() {
    const session = await getServerSession(authOptions);
    if (!session) redirect("/auth/login");

    return (
        <AdminLayout
            title="Kelola Seluruh Laporan"
            subtitle="Daftar manajemen laporan terpadu"
        >
            <AdminReportList />
        </AdminLayout>
    );
}

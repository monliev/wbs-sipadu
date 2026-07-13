import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminLayout from "@/components/admin/AdminLayout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function AdminPage() {
    const session = await getServerSession(authOptions);
    if (!session) redirect("/auth/login");

    return (
        <AdminLayout title="Dashboard Utama" subtitle="Ringkasan statistik sistem">
            <AdminDashboard />
        </AdminLayout>
    );
}

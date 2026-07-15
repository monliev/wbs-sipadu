import { getReportDetail } from "@/lib/actions/admin-detail";
import AdminReportDetail from "@/components/admin/AdminReportDetail";
import AdminLayout from "@/components/admin/AdminLayout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function AdminReportPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) redirect("/auth/login");

    const report = await getReportDetail(id);
    if (!report) return <div className="p-20 text-center">Laporan tidak ditemukan.</div>;

    return (
        <AdminLayout
            title="Detail Laporan"
            subtitle="Informasi mendalam & tindak lanjut"
        >
            <AdminReportDetail 
                report={report} 
                currentUserId={(session.user as any).id} 
                currentUserRole={(session.user as any).role}
            />
        </AdminLayout>
    );
}

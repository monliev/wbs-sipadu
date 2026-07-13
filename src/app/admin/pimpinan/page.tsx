import AdminLayout from "@/components/admin/AdminLayout";
import PimpinanDashboard from "@/components/admin/PimpinanDashboard";

export default function PimpinanPage() {
    return (
        <AdminLayout title="Dashboard Pimpinan">
            <PimpinanDashboard />
        </AdminLayout>
    );
}

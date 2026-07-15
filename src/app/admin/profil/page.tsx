import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AdminLayout from "@/components/admin/AdminLayout";
import ProfilForm from "@/components/admin/ProfilForm";

export default async function ProfilPage() {
    const session = await getServerSession(authOptions);
    if (!session) redirect("/auth/login");

    const userId = (session.user as any).id;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            opd: true
        }
    });

    if (!user) {
        return <div className="p-20 text-center">Data pengguna tidak ditemukan.</div>;
    }

    return (
        <AdminLayout
            title="Profil Pengguna"
            subtitle="Kelola informasi profil dan keamanan kata sandi Anda"
        >
            <ProfilForm user={user} />
        </AdminLayout>
    );
}

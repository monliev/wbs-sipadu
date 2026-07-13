"use server";

import { prisma } from "@/lib/prisma";
import { subMonths, startOfMonth, endOfMonth, format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { requirePimpinan } from "@/lib/auth-utils";

export async function getPimpinanAnalytics() {
    await requirePimpinan();
    // 1. Total Stats
    const totalReports = await prisma.laporan.count();
    const resolvedReports = await prisma.laporan.count({ where: { status: "selesai" } });
    const pendingReports = await prisma.laporan.count({ where: { status: "menunggu" } });
    const processReports = await prisma.laporan.count({ where: { status: "proses" } });

    // 2. Status Distribution
    const statusCounts = await prisma.laporan.groupBy({
        by: ['status'],
        _count: { _all: true }
    });

    // 3. Last 6 Months Trends
    const trends = [];
    for (let i = 5; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const start = startOfMonth(date);
        const end = endOfMonth(date);

        const count = await prisma.laporan.count({
            where: {
                created_at: {
                    gte: start,
                    lte: end
                }
            }
        });

        trends.push({
            month: format(date, "MMM", { locale: idLocale }),
            total: count
        });
    }

    // 4. Top OPD Performance (Most reports handled)
    const opdStats = await (prisma as any).oPD.findMany({
        where: { is_aktif: true },
        select: {
            nama: true,
            singkatan: true,
            _count: {
                select: { laporan: true }
            }
        },
        orderBy: {
            laporan: { _count: 'desc' }
        },
        take: 5
    });

    const opdPerformance = opdStats.map((o: any) => ({
        name: o.singkatan || o.nama.substring(0, 15),
        count: o._count.laporan
    }));

    return {
        stats: {
            total: totalReports,
            resolved: resolvedReports,
            pending: pendingReports,
            processing: processReports,
            rate: totalReports > 0 ? Math.round((resolvedReports / totalReports) * 100) : 0
        },
        statusData: statusCounts.map(s => ({ name: s.status, value: s._count._all })),
        trendData: trends,
        opdData: opdPerformance
    };
}

const { PrismaClient } = require("@prisma/client")
const { PrismaMariaDb } = require("@prisma/adapter-mariadb")
const bcrypt = require("bcryptjs")
require("dotenv").config()

const adapter = new PrismaMariaDb({ host: process.env.DATABASE_HOST, port: Number(process.env.DATABASE_PORT), user: process.env.DATABASE_USER, password: process.env.DATABASE_PASSWORD, database: process.env.DATABASE_NAME, allowPublicKeyRetrieval: true })
const prisma = new PrismaClient({ adapter })

async function main() {
  // 1. Seed Admin User
  const hashedPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@trenggalekkab.go.id' },
    update: {
      password: hashedPassword,
    },
    create: {
      nama: 'Administrator SIPADU',
      email: 'admin@trenggalekkab.go.id',
      password: hashedPassword,
      no_hp: '081234567890',
      role: 'petugas',
      provider: 'email',
    }
  })
  console.log('Admin user seeded.')
  const opds = [
    { nama: 'Sekretariat Daerah', kategori: 'Sekretariat' },
    { nama: 'Sekretariat DPRD', kategori: 'Sekretariat' },
    { nama: 'Dinas Pendidikan', kategori: 'Dinas' },
    { nama: 'Dinas Kesehatan', kategori: 'Dinas' },
    { nama: 'Dinas Pekerjaan Umum dan Penataan Ruang', kategori: 'Dinas' },
    { nama: 'Dinas Sosial', kategori: 'Dinas' },
    { nama: 'Dinas Kependudukan dan Pencatatan Sipil', kategori: 'Dinas' },
    { nama: 'Dinas Pertanian dan Pangan', kategori: 'Dinas' },
    { nama: 'Dinas Perindustrian dan Perdagangan', kategori: 'Dinas' },
    { nama: 'Dinas Tenaga Kerja dan Transmigrasi', kategori: 'Dinas' },
    { nama: 'Dinas Perhubungan', kategori: 'Dinas' },
    { nama: 'Dinas Lingkungan Hidup', kategori: 'Dinas' },
    { nama: 'Dinas Komunikasi dan Informatika', kategori: 'Dinas' },
    { nama: 'Dinas Koperasi dan UMKM', kategori: 'Dinas' },
    { nama: 'Dinas Pariwisata dan Kebudayaan', kategori: 'Dinas' },
    { nama: 'Dinas Perikanan', kategori: 'Dinas' },
    { nama: 'Dinas Pemberdayaan Masyarakat dan Desa', kategori: 'Dinas' },
    { nama: 'Dinas Perumahan dan Kawasan Permukiman', kategori: 'Dinas' },
    { nama: 'Badan Perencanaan Pembangunan Daerah (Bappeda)', kategori: 'Badan' },
    { nama: 'Badan Pendapatan Daerah', kategori: 'Badan' },
    { nama: 'Badan Kepegawaian Daerah', kategori: 'Badan' },
    { nama: 'Badan Penanggulangan Bencana Daerah (BPBD)', kategori: 'Badan' },
    { nama: 'Inspektorat Daerah', kategori: 'Badan' },
    { nama: 'RSUD dr. Soedomo Trenggalek', kategori: 'RSUD' },
    { nama: 'Puskesmas', kategori: 'Layanan Kesehatan' },
    { nama: 'Kecamatan / Kelurahan / Desa', kategori: 'Kecamatan' },
    { nama: 'BUMD / Perusahaan Daerah', kategori: 'BUMD' },
    { nama: 'Lainnya / Tidak Diketahui', kategori: 'Umum' },
  ]

  for (const opd of opds) {
    await prisma.oPD.upsert({
      where: { id: opds.indexOf(opd) + 1 },
      update: {},
      create: {
        ...opd,
        id: opds.indexOf(opd) + 1
      },
    })
  }
  console.log('Seeding OPD complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

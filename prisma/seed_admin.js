const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const adapter = new PrismaMariaDb({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
    const rawPassword = process.env.SEED_ADMIN_PASSWORD
    if (!rawPassword || rawPassword.length < 12) {
        throw new Error('Set SEED_ADMIN_PASSWORD (min 12 karakter) sebelum menjalankan seed_admin.js')
    }
    const hashedPassword = await bcrypt.hash(rawPassword, 10)
    console.log('Seeding admin user...')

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
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

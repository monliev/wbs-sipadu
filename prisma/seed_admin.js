const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
require('dotenv').config()

const adapter = new PrismaMariaDb({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
    const hashedPassword = await bcrypt.hash('admin123', 10)
    console.log('Seeding user with hash:', hashedPassword)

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

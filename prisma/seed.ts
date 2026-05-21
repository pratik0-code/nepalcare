import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const hospitalData = [
  { code: 'BIR', name: 'Bir Hospital', location: 'Kathmandu, Bagmati', type: 'Government', beds: 650, established: 1889 },
  { code: 'TUTH', name: 'TUTH', location: 'Maharajgunj, Kathmandu', type: 'Teaching', beds: 1200, established: 1956 },
  { code: 'PAT', name: 'Patan Hospital', location: 'Lalitpur, Bagmati', type: 'Mission', beds: 300, established: 1981 },
  { code: 'BPKIHS', name: 'BP Koirala Institute', location: 'Dharan, Koshi', type: 'Teaching', beds: 650, established: 1993 },
  { code: 'KIST', name: 'Kist Medical College', location: 'Imadol, Lalitpur', type: 'Private', beds: 300, established: 2009 },
]

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10)

  await prisma.user.upsert({
    where: { username: 'admin.super' },
    update: {},
    create: {
      username: 'admin.super',
      password: hashedPassword,
      name: 'Super Admin',
      role: 'SUPER_ADMIN'
    }
  })

  for (const h of hospitalData) {
    const hospital = await prisma.hospital.upsert({
      where: { code: h.code },
      update: {},
      create: h,
    })

    await prisma.user.upsert({
      where: { username: `${h.code.toLowerCase()}.admin` },
      update: {},
      create: {
        username: `${h.code.toLowerCase()}.admin`,
        password: hashedPassword,
        name: `${h.name} Admin`,
        role: 'HOSPITAL_ADMIN',
        hospitalId: hospital.id
      }
    })
  }

  const birHospital = await prisma.hospital.findUnique({ where: { code: 'BIR' } })
  
  if (birHospital) {
    await prisma.user.upsert({
      where: { username: 'bir.sharma01' },
      update: {},
      create: {
        username: 'bir.sharma01',
        password: hashedPassword,
        name: 'Dr. Sharma',
        role: 'DOCTOR',
        hospitalId: birHospital.id
      }
    })

    await prisma.user.upsert({
      where: { username: 'bir.billing01' },
      update: {},
      create: {
        username: 'bir.billing01',
        password: hashedPassword,
        name: 'Billing Dept',
        role: 'REGISTRATION',
        hospitalId: birHospital.id
      }
    })
  }

  console.log('Seeded hospitals and users')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Find all hospitals except BIR
  const hospitals = await prisma.hospital.findMany({
    where: {
      code: { not: 'BIR' }
    }
  })

  for (const hospital of hospitals) {
    console.log(`Deleting ${hospital.name}...`)
    await prisma.$transaction([
      prisma.report.deleteMany({ where: { hospitalId: hospital.id } }),
      prisma.patient.deleteMany({ where: { hospitalId: hospital.id } }),
      prisma.user.deleteMany({ where: { hospitalId: hospital.id } }),
      prisma.hospital.delete({ where: { id: hospital.id } })
    ])
  }
  console.log('Dummy hospitals deleted.')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

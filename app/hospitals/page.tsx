import { prisma } from '@/lib/prisma'
import ClientHospitalList from './ClientHospitalList'

export default async function HospitalsList() {
  const hospitals = await prisma.hospital.findMany()

  return (
    <>
      <div className="page-header">
        <div className="nepal-accent"></div>
        <div className="page-title">Registered Hospitals</div>
        <div className="page-subtitle">All hospitals connected to the NepalCare national network</div>
      </div>
      <ClientHospitalList initialHospitals={hospitals} />
    </>
  )
}

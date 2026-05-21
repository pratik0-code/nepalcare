import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role')
    const userHospitalId = req.headers.get('x-user-hospital')

    if (role !== 'DOCTOR') {
      return NextResponse.json({ error: 'Unauthorized: Only Doctors can add reports' }, { status: 403 })
    }

    const data = await req.json()
    const { patientId, type, date, doctor, diagnosis, treatment, followup } = data
    const hospitalId = userHospitalId!

    const patient = await prisma.patient.findUnique({ where: { id: patientId } })
    if (!patient) return NextResponse.json({ error: 'Patient not found' }, { status: 404 })

    const hospital = await prisma.hospital.findUnique({ where: { id: hospitalId } })
    if (!hospital) return NextResponse.json({ error: 'Hospital not found' }, { status: 404 })

    const report = await prisma.report.create({
      data: {
        type,
        date: new Date(date),
        doctor,
        diagnosis,
        treatment,
        followup,
        patientId,
        hospitalId
      }
    })

    return NextResponse.json(report)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to add report' }, { status: 500 })
  }
}

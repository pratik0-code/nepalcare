import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

function generateNPC() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return 'NPC-' + code;
}

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role')
    const userHospitalId = req.headers.get('x-user-hospital')

    if (role !== 'REGISTRATION') {
      return NextResponse.json({ error: 'Unauthorized: Only Registration staff can register patients' }, { status: 403 })
    }

    const data = await req.json()
    const { firstName, lastName, dob, gender, bloodGroup, phone, address, province, complaint, billerName, referralDoctor, registrationFee } = data
    const hospitalId = userHospitalId!

    const hospital = await prisma.hospital.findUnique({ where: { id: hospitalId } })
    if (!hospital) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 400 })
    }

    let npc = generateNPC()
    while (await prisma.patient.findUnique({ where: { id: npc } })) {
      npc = generateNPC()
    }

    const patient = await prisma.patient.create({
      data: {
        id: npc,
        firstName,
        lastName,
        dob: new Date(dob),
        gender,
        bloodGroup,
        phone,
        address,
        province,
        hospitalId: hospital.id,
        complaint,
        billerName: billerName || 'Unknown',
        referralDoctor: referralDoctor || 'General',
        registrationFee: parseFloat(registrationFee) || 0
      },
      include: { hospital: true }
    })

    return NextResponse.json(patient)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to register patient' }, { status: 500 })
  }
}

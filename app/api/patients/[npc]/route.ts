import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request, { params }: { params: Promise<{ npc: string }> }) {
  try {
    const resolvedParams = await params;
    const patient = await prisma.patient.findUnique({
      where: { id: resolvedParams.npc },
      include: {
        hospital: true,
        reports: {
          include: { hospital: true },
          orderBy: { date: 'desc' }
        }
      }
    })

    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    return NextResponse.json(patient)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to lookup patient' }, { status: 500 })
  }
}

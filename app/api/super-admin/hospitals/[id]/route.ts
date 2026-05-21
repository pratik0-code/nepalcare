import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const role = req.headers.get('x-user-role')
    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = params
    
    await prisma.$transaction([
      prisma.report.deleteMany({ where: { hospitalId: id } }),
      prisma.patient.deleteMany({ where: { hospitalId: id } }),
      prisma.user.deleteMany({ where: { hospitalId: id } }),
      prisma.hospital.delete({ where: { id } })
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

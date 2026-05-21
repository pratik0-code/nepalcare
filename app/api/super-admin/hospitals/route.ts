import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role')
    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const data = await req.json()
    const hospital = await prisma.hospital.create({ data })

    const rawPassword = Math.random().toString(36).slice(-8)
    const hashedPassword = await bcrypt.hash(rawPassword, 10)
    const adminUsername = `${data.code.toLowerCase()}.admin`

    const admin = await prisma.user.create({
      data: {
        username: adminUsername,
        password: hashedPassword,
        name: `${data.name} Admin`,
        role: 'HOSPITAL_ADMIN',
        hospitalId: hospital.id
      }
    })

    return NextResponse.json({
      hospital,
      admin: {
        username: admin.username,
        password: rawPassword
      }
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

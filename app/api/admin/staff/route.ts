import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role')
    const hospitalId = req.headers.get('x-user-hospital')
    
    if (role !== 'HOSPITAL_ADMIN' || !hospitalId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { name, role: newRole } = await req.json()
    
    const hospital = await prisma.hospital.findUnique({ where: { id: hospitalId } })
    if (!hospital) return NextResponse.json({ error: 'Hospital missing' }, { status: 400 })

    const firstName = name.split(' ')[0].replace(/[^a-zA-Z]/g, '').toLowerCase() || 'user'
    const randomDigits = Math.floor(10 + Math.random() * 90)
    let baseUsername = `${hospital.code.toLowerCase()}.${firstName}${randomDigits}`

    while (await prisma.user.findUnique({ where: { username: baseUsername } })) {
      const newDigits = Math.floor(10 + Math.random() * 90)
      baseUsername = `${hospital.code.toLowerCase()}.${firstName}${newDigits}`
    }

    const rawPassword = Math.random().toString(36).slice(-8)
    const hashedPassword = await bcrypt.hash(rawPassword, 10)

    const user = await prisma.user.create({
      data: {
        username: baseUsername,
        password: hashedPassword,
        name: name,
        role: newRole,
        hospitalId: hospital.id
      }
    })

    return NextResponse.json({
      staff: {
        name: user.name,
        role: user.role,
        username: user.username,
        password: rawPassword
      }
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

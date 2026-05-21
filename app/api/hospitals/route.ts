import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const hospitals = await prisma.hospital.findMany()
  return NextResponse.json(hospitals)
}

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { decrypt } from '@/lib/auth'

export async function proxy(request: NextRequest) {
  const session = request.cookies.get('session')?.value
  const isLoginPage = request.nextUrl.pathname.startsWith('/login')
  const isApiAuthRoute = request.nextUrl.pathname.startsWith('/api/auth')
  const isSuperAdminRoute = request.nextUrl.pathname.startsWith('/super-admin')
  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin')
  const isHospitalsRoute = request.nextUrl.pathname.startsWith('/hospitals')
  const isPatientsRoute = request.nextUrl.pathname.startsWith('/patients')
  const isRegisterRoute = request.nextUrl.pathname.startsWith('/register')
  const isLookupRoute = request.nextUrl.pathname.startsWith('/lookup')
  const isReportsRoute = request.nextUrl.pathname.startsWith('/reports')

  if (isApiAuthRoute) return NextResponse.next()

  if (!session && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (session) {
    const payload = await decrypt(session)
    if (!payload && !isLoginPage) {
      const res = NextResponse.redirect(new URL('/login', request.url))
      res.cookies.delete('session')
      return res
    }
    if (payload && isLoginPage) {
      return NextResponse.redirect(new URL('/', request.url))
    }

    if (payload && request.nextUrl.pathname === '/') {
      if (payload.role === 'REGISTRATION') return NextResponse.redirect(new URL('/register', request.url))
      if (payload.role === 'DOCTOR') return NextResponse.redirect(new URL('/lookup', request.url))
      if (payload.role === 'HOSPITAL_ADMIN') return NextResponse.redirect(new URL('/admin', request.url))
      if (payload.role === 'SUPER_ADMIN') return NextResponse.redirect(new URL('/super-admin', request.url))
    }
    
    if (payload && isSuperAdminRoute && payload.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/', request.url))
    }

    if (payload && isAdminRoute && payload.role !== 'HOSPITAL_ADMIN') {
      return NextResponse.redirect(new URL('/', request.url))
    }

    if (payload && isHospitalsRoute && payload.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/', request.url))
    }

    if (payload && isPatientsRoute && !['SUPER_ADMIN', 'HOSPITAL_ADMIN'].includes(payload.role as string)) {
      return NextResponse.redirect(new URL('/', request.url))
    }

    if (payload && isRegisterRoute && payload.role !== 'REGISTRATION') {
      return NextResponse.redirect(new URL('/', request.url))
    }

    if (payload && (isLookupRoute || isReportsRoute) && payload.role !== 'DOCTOR') {
      return NextResponse.redirect(new URL('/', request.url))
    }
    
    const response = NextResponse.next()
    
    if (payload) {
      response.headers.set('x-user-role', payload.role as string)
      response.headers.set('x-user-hospital', payload.hospitalId as string)
      response.headers.set('x-user-name', payload.name as string)
      response.headers.set('x-user-username', payload.username as string)
      response.headers.set('x-user-hospital-name', payload.hospitalName as string)
    }
    
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

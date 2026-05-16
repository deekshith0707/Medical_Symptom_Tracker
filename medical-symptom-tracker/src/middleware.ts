import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;
  
  // Allow access to login, register, admin, dashboard, dashboard-working, dashboard-simple, dashboard-fixed, symptoms, visit-summary, debug, and static files
  if (request.nextUrl.pathname.startsWith('/login') || 
      request.nextUrl.pathname.startsWith('/register') ||
      request.nextUrl.pathname.startsWith('/admin') ||
      request.nextUrl.pathname.startsWith('/dashboard') ||
      request.nextUrl.pathname.startsWith('/dashboard-working') ||
      request.nextUrl.pathname.startsWith('/dashboard-simple') ||
      request.nextUrl.pathname.startsWith('/dashboard-fixed') ||
      request.nextUrl.pathname.startsWith('/symptoms') ||
      request.nextUrl.pathname.startsWith('/visit-summary') ||
      request.nextUrl.pathname.startsWith('/debug') ||
      request.nextUrl.pathname.startsWith('/_next') ||
      request.nextUrl.pathname.startsWith('/favicon.ico') ||
      request.nextUrl.pathname === '/') {
    return NextResponse.next();
  }

  // For API routes - handle authentication
  if (request.nextUrl.pathname.startsWith('/api/')) {
    // Allow all auth endpoints without authentication for now
    if (request.nextUrl.pathname.startsWith('/api/auth/')) {
      return NextResponse.next();
    }

    // Allow admin endpoints without authentication
    if (request.nextUrl.pathname.startsWith('/api/admin/')) {
      return NextResponse.next();
    }

    // For /api/auth/me, require authentication and set headers
    if (request.nextUrl.pathname === '/api/auth/me') {
      if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const payload = verifyToken(token);
      if (!payload) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }

      // Add user info to headers for this specific route
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', payload.userId);
      requestHeaders.set('x-user-email', payload.email);
      requestHeaders.set('x-user-role', payload.role);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    // Allow symptoms and visit-summary APIs without authentication for now
    if (request.nextUrl.pathname.startsWith('/api/symptoms') ||
        request.nextUrl.pathname.startsWith('/api/visit-summary')) {
      // Add a default user ID for testing
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', 'cmouh7ne400023blm8yc9z4tv');
      requestHeaders.set('x-user-email', 'test3@example.com');
      requestHeaders.set('x-user-role', 'PATIENT');

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    // For /api/auth/me, require authentication and set headers
    if (request.nextUrl.pathname === '/api/auth/me') {
      if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const payload = verifyToken(token);
      if (!payload) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }

      // Add user info to headers for this specific route
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', payload.userId);
      requestHeaders.set('x-user-email', payload.email);
      requestHeaders.set('x-user-role', payload.role);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    // For other API routes that need authentication
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Add user info to headers for API routes
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId);
    requestHeaders.set('x-user-email', payload.email);
    requestHeaders.set('x-user-role', payload.role);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  // Protect all other routes (pages)
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const payload = verifyToken(token);
  if (!payload) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('auth-token');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

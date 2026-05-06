import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Protect /zenc-ops and its sub-routes
  if (path.startsWith('/zenc-ops')) {
    const token = request.cookies.get('zenc_token')?.value;
    const roleStr = request.cookies.get('zenc_role')?.value;

    // 1. If no token is present, kick out to /login
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      // 2. Check if user has admin permissions
      const permissions: string[] = roleStr ? JSON.parse(roleStr) : [];
      
      // If they don't have ROLE_MANAGE, they are a student or normal teacher
      // Kick them out to /dashboard
      if (!permissions.includes('ROLE_MANAGE')) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      
      // 3. Valid token & Valid Admin Role -> Let them pass
      return NextResponse.next();
      
    } catch (e) {
      // Fallback in case cookie data is tampered/invalid
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

// Config to run the middleware strictly on specific paths
export const config = {
  matcher: ['/zenc-ops/:path*'],
};

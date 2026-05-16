import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();
    console.log('Token received:', token);
    console.log('JWT_SECRET:', process.env.JWT_SECRET);
    
    const payload = verifyToken(token);
    console.log('Verified payload:', payload);
    
    return NextResponse.json({ 
      success: !!payload,
      payload,
      envSecret: process.env.JWT_SECRET ? 'exists' : 'missing'
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}

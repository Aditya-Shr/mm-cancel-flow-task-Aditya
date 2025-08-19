import { NextRequest, NextResponse } from 'next/server'
import { CSRFProtection } from '../../../lib/csrf'

export async function GET(request: NextRequest) {
  try {
    const userId = '550e8400-e29b-41d4-a716-446655440000' // Hardcoded for now
    
    // Generate a proper CSRF token
    const token = CSRFProtection.generateServerToken(userId)
    
    return NextResponse.json({ 
      success: true, 
      token,
      userId 
    })
  } catch (error) {
    console.error('CSRF token generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate CSRF token' },
      { status: 500 }
    )
  }
}

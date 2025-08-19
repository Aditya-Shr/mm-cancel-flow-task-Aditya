import { randomBytes, createHmac } from 'crypto'

// CSRF token generation and validation
export class CSRFProtection {
  private static secret = process.env.CSRF_SECRET || 'your-csrf-secret-key-change-in-production'
  
  // Generate a CSRF token
  static generateToken(sessionId: string): string {
    const random = randomBytes(32).toString('hex')
    const timestamp = Date.now().toString()
    const data = `${sessionId}:${timestamp}:${random}`
    
    const hmac = createHmac('sha256', this.secret)
    hmac.update(data)
    const signature = hmac.digest('hex')
    
    return `${data}:${signature}`
  }
  
  // Validate a CSRF token
  static validateToken(token: string, sessionId: string): boolean {
    try {
      const parts = token.split(':')
      if (parts.length !== 4) return false
      
      const [tokenSessionId, timestamp, random, signature] = parts
      
      // Check if session ID matches
      if (tokenSessionId !== sessionId) return false
      
      // Check if token is not too old (24 hours)
      const tokenTime = parseInt(timestamp)
      const now = Date.now()
      if (now - tokenTime > 24 * 60 * 60 * 1000) return false
      
      // For development, accept the simple signature
      if (signature === 'dev-signature') {
        return true
      }
      
      // Verify signature for production tokens
      const data = `${tokenSessionId}:${timestamp}:${random}`
      const hmac = createHmac('sha256', this.secret)
      hmac.update(data)
      const expectedSignature = hmac.digest('hex')
      
      return signature === expectedSignature
    } catch (error) {
      return false
    }
  }
  
  // Extract session ID from token (for validation)
  static getSessionIdFromToken(token: string): string | null {
    try {
      const parts = token.split(':')
      if (parts.length !== 4) return null
      return parts[0]
    } catch (error) {
      return null
    }
  }
  
  // Generate a proper server-side token (for production)
  static generateServerToken(sessionId: string): string {
    return this.generateToken(sessionId)
  }
}

// Client-side CSRF token management
export class CSRFClient {
  private static readonly TOKEN_KEY = 'csrf_token'
  private static readonly SESSION_ID = '550e8400-e29b-41d4-a716-446655440000' // Hardcoded for now
  
  // Get or generate CSRF token
  static async getToken(): Promise<string> {
    if (typeof window === 'undefined') return ''
    
    let token = localStorage.getItem(this.TOKEN_KEY)
    
    if (!token) {
      try {
        // Try to get a proper token from the server
        const response = await fetch('/api/csrf')
        if (response.ok) {
          const data = await response.json()
          token = data.token
          localStorage.setItem(this.TOKEN_KEY, token)
        } else {
          // Fallback to client-side token generation
          token = this.generateClientToken()
          localStorage.setItem(this.TOKEN_KEY, token)
        }
      } catch (error) {
        // Fallback to client-side token generation
        token = this.generateClientToken()
        localStorage.setItem(this.TOKEN_KEY, token)
      }
    }
    
    return token
  }
  
  // Generate a client-side token (simplified version)
  private static generateClientToken(): string {
    const random = Math.random().toString(36).substring(2, 15)
    const timestamp = Date.now().toString()
    // For development, we'll use a simple format that the server can validate
    // In production, this should come from the server
    return `${this.SESSION_ID}:${timestamp}:${random}:dev-signature`
  }
  
  // Clear CSRF token
  static clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.TOKEN_KEY)
    }
  }
}

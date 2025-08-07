import { User } from '@/types'
import { db } from './database'

export class AuthService {
  private currentUser: User | null = null

  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null
    
    if (!this.currentUser) {
      const userId = localStorage.getItem('currentUserId')
      if (userId) {
        this.currentUser = db.getUserById(userId)
      }
    }
    
    return this.currentUser
  }

  async login(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    // Simulate password check (in real app, you'd hash and compare)
    const user = db.getUserByEmail(email)
    
    if (!user) {
      return { success: false, error: 'User not found' }
    }
    
    // For demo purposes, accept any password
    this.currentUser = user
    localStorage.setItem('currentUserId', user.id)
    
    return { success: true, user }
  }

  async register(name: string, email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    const existingUser = db.getUserByEmail(email)
    
    if (existingUser) {
      return { success: false, error: 'User already exists' }
    }
    
    const user = db.createUser({ name, email })
    this.currentUser = user
    localStorage.setItem('currentUserId', user.id)
    
    return { success: true, user }
  }

  logout(): void {
    this.currentUser = null
    localStorage.removeItem('currentUserId')
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  }
}

export const auth = new AuthService()

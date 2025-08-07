import { User, WalkingGroup, Walk, UserProgress } from '@/types'

// Simulated database using localStorage
class Database {
  private getFromStorage<T>(key: string): T[] {
    if (typeof window === 'undefined') return []
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : []
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    if (typeof window === 'undefined') return
    localStorage.setItem(key, JSON.stringify(data))
  }

  // Users
  getUsers(): User[] {
    return this.getFromStorage<User>('users')
  }

  getUserById(id: string): User | null {
    const users = this.getUsers()
    return users.find(user => user.id === id) || null
  }

  getUserByEmail(email: string): User | null {
    const users = this.getUsers()
    return users.find(user => user.email === email) || null
  }

  createUser(userData: Omit<User, 'id' | 'joinedAt' | 'totalWalks' | 'totalDistance' | 'currentStreak'>): User {
    const users = this.getUsers()
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      joinedAt: new Date(),
      totalWalks: 0,
      totalDistance: 0,
      currentStreak: 0
    }
    users.push(newUser)
    this.saveToStorage('users', users)
    return newUser
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    const users = this.getUsers()
    const index = users.findIndex(user => user.id === id)
    if (index === -1) return null
    
    users[index] = { ...users[index], ...updates }
    this.saveToStorage('users', users)
    return users[index]
  }

  // Walking Groups
  getWalkingGroups(): WalkingGroup[] {
    return this.getFromStorage<WalkingGroup>('walkingGroups')
  }

  getWalkingGroupById(id: string): WalkingGroup | null {
    const groups = this.getWalkingGroups()
    return groups.find(group => group.id === id) || null
  }

  createWalkingGroup(groupData: Omit<WalkingGroup, 'id' | 'members' | 'createdAt'>): WalkingGroup {
    const groups = this.getWalkingGroups()
    const newGroup: WalkingGroup = {
      ...groupData,
      id: Date.now().toString(),
      members: [groupData.createdBy],
      createdAt: new Date()
    }
    groups.push(newGroup)
    this.saveToStorage('walkingGroups', groups)
    return newGroup
  }

  joinGroup(groupId: string, userId: string): boolean {
    const groups = this.getWalkingGroups()
    const group = groups.find(g => g.id === groupId)
    if (!group || group.members.includes(userId)) return false
    
    group.members.push(userId)
    this.saveToStorage('walkingGroups', groups)
    return true
  }

  leaveGroup(groupId: string, userId: string): boolean {
    const groups = this.getWalkingGroups()
    const group = groups.find(g => g.id === groupId)
    if (!group) return false
    
    group.members = group.members.filter(id => id !== userId)
    this.saveToStorage('walkingGroups', groups)
    return true
  }

  // Walks
  getWalks(): Walk[] {
    return this.getFromStorage<Walk>('walks')
  }

  getUserWalks(userId: string): Walk[] {
    const walks = this.getWalks()
    return walks.filter(walk => walk.userId === userId)
  }

  createWalk(walkData: Omit<Walk, 'id'>): Walk {
    const walks = this.getWalks()
    const newWalk: Walk = {
      ...walkData,
      id: Date.now().toString()
    }
    walks.push(newWalk)
    this.saveToStorage('walks', walks)
    
    // Update user stats
    this.updateUserStats(walkData.userId)
    
    return newWalk
  }

  private updateUserStats(userId: string): void {
    const user = this.getUserById(userId)
    if (!user) return

    const userWalks = this.getUserWalks(userId)
    const totalWalks = userWalks.length
    const totalDistance = userWalks.reduce((sum, walk) => sum + (walk.distance || 0), 0)
    
    // Calculate current streak
    const sortedWalks = userWalks.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    let currentStreak = 0
    let currentDate = new Date()
    
    for (const walk of sortedWalks) {
      const walkDate = new Date(walk.date)
      const daysDiff = Math.floor((currentDate.getTime() - walkDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff <= 1) {
        currentStreak++
        currentDate = walkDate
      } else {
        break
      }
    }

    this.updateUser(userId, {
      totalWalks,
      totalDistance,
      currentStreak
    })
  }

  // User Progress
  getUserProgress(userId: string): UserProgress {
    const progress = this.getFromStorage<UserProgress>('userProgress')
    const userProgress = progress.find(p => p.userId === userId)
    
    if (!userProgress) {
      const newProgress: UserProgress = {
        userId,
        weeklyGoal: 5,
        currentWeekWalks: 0,
        monthlyDistance: 0,
        achievements: []
      }
      progress.push(newProgress)
      this.saveToStorage('userProgress', progress)
      return newProgress
    }
    
    return userProgress
  }

  updateUserProgress(userId: string, updates: Partial<UserProgress>): UserProgress {
    const progress = this.getFromStorage<UserProgress>('userProgress')
    const index = progress.findIndex(p => p.userId === userId)
    
    if (index === -1) {
      const newProgress: UserProgress = {
        userId,
        weeklyGoal: 5,
        currentWeekWalks: 0,
        monthlyDistance: 0,
        achievements: [],
        ...updates
      }
      progress.push(newProgress)
      this.saveToStorage('userProgress', progress)
      return newProgress
    }
    
    progress[index] = { ...progress[index], ...updates }
    this.saveToStorage('userProgress', progress)
    return progress[index]
  }
}

export const db = new Database()

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  joinedAt: Date
  totalWalks: number
  totalDistance: number
  currentStreak: number
}

export interface WalkingGroup {
  id: string
  name: string
  description: string
  location: string
  startTime: string
  duration: number
  difficulty: 'Easy' | 'Moderate' | 'Hard'
  days: string[]
  createdBy: string
  members: string[]
  createdAt: Date
}

export interface Walk {
  id: string
  userId: string
  groupId?: string
  duration: number
  distance?: number
  date: Date
  type: 'solo' | 'group'
  notes?: string
}

export interface UserProgress {
  userId: string
  weeklyGoal: number
  currentWeekWalks: number
  monthlyDistance: number
  achievements: string[]
}

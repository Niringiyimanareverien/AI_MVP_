"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MapPin, Clock, Users, Play, Calendar, Target, LogOut } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { WalkingGroup, Walk, User } from '@/types'
import { db } from '@/lib/database'
import LoginForm from '@/components/LoginForm'

export default function MorningWalkClub() {
  const { user, logout, isLoading } = useAuth()
  const [activeTab, setActiveTab] = useState("join")
  const [walkMinutes, setWalkMinutes] = useState(15)
  const [walkingGroups, setWalkingGroups] = useState<WalkingGroup[]>([])
  const [userWalks, setUserWalks] = useState<Walk[]>([])
  const [isRecordingWalk, setIsRecordingWalk] = useState(false)

  // Form states
  const [groupForm, setGroupForm] = useState({
    name: '',
    description: '',
    location: '',
    startTime: '07:00',
    duration: 30,
    days: [] as string[]
  })

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = () => {
    const groups = db.getWalkingGroups()
    const walks = user ? db.getUserWalks(user.id) : []
    setWalkingGroups(groups)
    setUserWalks(walks)
  }

  const handleJoinGroup = async (groupId: string) => {
    if (!user) return
    
    const success = db.joinGroup(groupId, user.id)
    if (success) {
      loadData()
    }
  }

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    const group = db.createWalkingGroup({
      ...groupForm,
      difficulty: 'Easy',
      createdBy: user.id
    })

    if (group) {
      setGroupForm({
        name: '',
        description: '',
        location: '',
        startTime: '07:00',
        duration: 30,
        days: []
      })
      loadData()
      setActiveTab('join')
    }
  }

  const handleRecordWalk = async () => {
    if (!user) return
    
    setIsRecordingWalk(true)
    
    // Simulate walk recording
    setTimeout(() => {
      const walk = db.createWalk({
        userId: user.id,
        duration: walkMinutes,
        distance: walkMinutes * 0.05, // Rough estimate: 0.05 miles per minute
        type: 'solo',
        date: new Date()
      })
      
      if (walk) {
        loadData()
      }
      setIsRecordingWalk(false)
    }, 2000)
  }

  const toggleDay = (day: string) => {
    setGroupForm(prev => ({
      ...prev,
      days: prev.days.includes(day) 
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }))
  }

  const getWeeklyProgress = () => {
    if (!userWalks.length) return 0
    
    const now = new Date()
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()))
    const weekWalks = userWalks.filter(walk => 
      new Date(walk.date) >= weekStart
    )
    return weekWalks.length
  }

  const getMonthlyDistance = () => {
    if (!userWalks.length) return 0
    
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthWalks = userWalks.filter(walk => 
      new Date(walk.date) >= monthStart
    )
    return monthWalks.reduce((sum, walk) => sum + (walk.distance || 0), 0)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <LoginForm />
  }

  const weeklyProgress = getWeeklyProgress()
  const monthlyDistance = getMonthlyDistance()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="text-center flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Local Morning Walk Club</h1>
            <p className="text-lg text-gray-600">
              Welcome back, {user.name}! Ready for your next walk?
            </p>
          </div>
          <Button variant="outline" onClick={logout} className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="join">Find Walks</TabsTrigger>
            <TabsTrigger value="create">Create Group</TabsTrigger>
            <TabsTrigger value="solo">Solo Walk</TabsTrigger>
            <TabsTrigger value="progress">My Progress</TabsTrigger>
          </TabsList>

          {/* Find Walks Tab */}
          <TabsContent value="join" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Walking Groups Near You
                </CardTitle>
                <CardDescription>
                  Join a local group and make morning walks social and fun
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {walkingGroups.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    No walking groups yet. Be the first to create one!
                  </p>
                ) : (
                  walkingGroups.map((group) => {
                    const isJoined = group.members.includes(user.id)
                    return (
                      <div key={group.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-lg">{group.name}</h3>
                          <Badge variant="secondary">{group.difficulty}</Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{group.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {group.startTime}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {group.location}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {group.members.length} members
                          </div>
                        </div>
                        <div className="mb-3">
                          <span className="text-sm text-gray-500">Days: </span>
                          {group.days.join(', ')}
                        </div>
                        <Button 
                          className="w-full" 
                          onClick={() => handleJoinGroup(group.id)}
                          disabled={isJoined}
                        >
                          {isJoined ? 'Already Joined' : 'Join This Group'}
                        </Button>
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Create Group Tab */}
          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Start Your Own Walking Group</CardTitle>
                <CardDescription>
                  Create a group that fits your schedule and preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateGroup} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="group-name">Group Name</Label>
                      <Input 
                        id="group-name" 
                        placeholder="e.g., Morning Energizers"
                        value={groupForm.name}
                        onChange={(e) => setGroupForm({...groupForm, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Start Time</Label>
                      <Input 
                        id="time" 
                        type="time" 
                        value={groupForm.startTime}
                        onChange={(e) => setGroupForm({...groupForm, startTime: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Meeting Location</Label>
                    <Input 
                      id="location" 
                      placeholder="e.g., Main Street Park entrance"
                      value={groupForm.location}
                      onChange={(e) => setGroupForm({...groupForm, location: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input 
                      id="description" 
                      placeholder="Brief description of your walking style"
                      value={groupForm.description}
                      onChange={(e) => setGroupForm({...groupForm, description: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Days per Week</Label>
                      <div className="flex gap-2">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                          <Button 
                            key={day}
                            type="button"
                            variant={groupForm.days.includes(day) ? "default" : "outline"} 
                            size="sm" 
                            className="w-10 h-10 p-0"
                            onClick={() => toggleDay(day)}
                          >
                            {day[0]}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Input 
                        id="duration" 
                        type="number" 
                        min="15" 
                        max="60"
                        value={groupForm.duration}
                        onChange={(e) => setGroupForm({...groupForm, duration: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full">Create Walking Group</Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Solo Walk Tab */}
          <TabsContent value="solo" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  Start Your Solo Walk
                </CardTitle>
                <CardDescription>
                  Perfect for building the habit at your own pace
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="text-6xl font-bold text-blue-600 mb-2">{walkMinutes}</div>
                  <div className="text-gray-600 mb-4">minutes</div>
                  <div className="flex justify-center gap-2 mb-6">
                    <Button 
                      variant="outline" 
                      onClick={() => setWalkMinutes(Math.max(15, walkMinutes - 5))}
                    >
                      -5 min
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setWalkMinutes(Math.min(45, walkMinutes + 5))}
                    >
                      +5 min
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">Choose Your Motivation:</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
                      <div className="text-2xl">🎵</div>
                      <div>Music Playlist</div>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
                      <div className="text-2xl">🎧</div>
                      <div>Podcast</div>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
                      <div className="text-2xl">🧘</div>
                      <div>Mindful Walking</div>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
                      <div className="text-2xl">📱</div>
                      <div>Call a Friend</div>
                    </Button>
                  </div>
                </div>
                
                <Button 
                  className="w-full text-lg py-6" 
                  onClick={handleRecordWalk}
                  disabled={isRecordingWalk}
                >
                  {isRecordingWalk ? 'Recording Walk...' : 'Start Walking Now'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">This Week</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{weeklyProgress}/5</div>
                  <p className="text-xs text-muted-foreground">walks completed</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Distance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{monthlyDistance.toFixed(1)}</div>
                  <p className="text-xs text-muted-foreground">miles this month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{user.currentStreak}</div>
                  <p className="text-xs text-muted-foreground">days in a row</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Weekly Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                    <div key={day} className="text-center">
                      <div className="text-xs text-gray-500 mb-1">{day}</div>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                        index < weeklyProgress ? 'bg-green-500 text-white' : 'bg-gray-200'
                      }`}>
                        {index < weeklyProgress ? '✓' : ''}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <Badge variant="secondary" className="mb-2">Goal: 5 walks per week</Badge>
                  <p className="text-sm text-gray-600">
                    {weeklyProgress >= 5 
                      ? "Congratulations! You've reached your weekly goal!" 
                      : `${5 - weeklyProgress} more walks to reach your weekly goal.`
                    }
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Recent Walks
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userWalks.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No walks recorded yet. Start your first walk!</p>
                ) : (
                  <div className="space-y-3">
                    {userWalks.slice(-5).reverse().map((walk) => (
                      <div key={walk.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{walk.duration} minutes</div>
                          <div className="text-sm text-gray-500">
                            {new Date(walk.date).toLocaleDateString()} • {walk.type}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{(walk.distance || 0).toFixed(1)} mi</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

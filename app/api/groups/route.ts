import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/database'

export async function GET() {
  try {
    const groups = db.getWalkingGroups()
    return NextResponse.json(groups)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, location, startTime, duration, createdBy, days } = body

    if (!name || !location || !startTime || !duration || !createdBy) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const group = db.createWalkingGroup({
      name,
      description,
      location,
      startTime,
      duration,
      difficulty: 'Easy',
      days,
      createdBy
    })

    return NextResponse.json(group, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create group' }, { status: 500 })
  }
}

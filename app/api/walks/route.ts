import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/database'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  try {
    if (userId) {
      const walks = db.getUserWalks(userId)
      return NextResponse.json(walks)
    } else {
      const walks = db.getWalks()
      return NextResponse.json(walks)
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch walks' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, duration, distance, type, groupId, notes } = body

    if (!userId || !duration) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const walk = db.createWalk({
      userId,
      duration,
      distance: distance || 0,
      type,
      groupId,
      notes,
      date: new Date()
    })

    return NextResponse.json(walk, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to record walk' }, { status: 500 })
  }
}

'use server'

import { db } from './database'
import { revalidatePath } from 'next/cache'

export async function createWalkingGroupAction(formData: FormData) {
  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const location = formData.get('location') as string
  const startTime = formData.get('startTime') as string
  const duration = parseInt(formData.get('duration') as string)
  const createdBy = formData.get('createdBy') as string
  const days = formData.getAll('days') as string[]

  if (!name || !location || !startTime || !duration || !createdBy) {
    return { success: false, error: 'Missing required fields' }
  }

  try {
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

    revalidatePath('/')
    return { success: true, group }
  } catch (error) {
    return { success: false, error: 'Failed to create group' }
  }
}

export async function joinGroupAction(groupId: string, userId: string) {
  try {
    const success = db.joinGroup(groupId, userId)
    if (success) {
      revalidatePath('/')
      return { success: true }
    }
    return { success: false, error: 'Failed to join group' }
  } catch (error) {
    return { success: false, error: 'Failed to join group' }
  }
}

export async function recordWalkAction(formData: FormData) {
  const userId = formData.get('userId') as string
  const duration = parseInt(formData.get('duration') as string)
  const distance = parseFloat(formData.get('distance') as string) || 0
  const type = formData.get('type') as 'solo' | 'group'
  const groupId = formData.get('groupId') as string || undefined
  const notes = formData.get('notes') as string || undefined

  if (!userId || !duration) {
    return { success: false, error: 'Missing required fields' }
  }

  try {
    const walk = db.createWalk({
      userId,
      duration,
      distance,
      type,
      groupId,
      notes,
      date: new Date()
    })

    revalidatePath('/')
    return { success: true, walk }
  } catch (error) {
    return { success: false, error: 'Failed to record walk' }
  }
}

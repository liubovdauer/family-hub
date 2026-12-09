import type { FamilyMemberId } from '../data/familyMembers'

export type TaskPriority = 'low' | 'normal' | 'high'
export type TaskStatus = 'open' | 'completed'

export type FamilyTask = {
  id: string
  title: string
  description: string
  dueDate: string | null
  priority: TaskPriority
  status: TaskStatus
  assigneeIds: FamilyMemberId[]
  isFamilyTask: boolean
  createdAt: string
  updatedAt: string
}

export type FamilyTaskDraft = Omit<FamilyTask, 'id' | 'createdAt' | 'updatedAt'>

export type TaskStorage = {
  version: 1
  tasks: FamilyTask[]
}

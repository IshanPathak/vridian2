import type { LearnSession, LessonProgress, LearnUser } from '../types/learn'
import { LEARN_INVITES } from './learnContent'

const SESSION_KEY = 'vridian-learn-session-v1'
const PROGRESS_KEY = 'vridian-learn-progress-v1'
const INVITES_KEY = 'vridian-learn-invites-v1'

function readInvites(): LearnUser[] {
  try {
    const raw = localStorage.getItem(INVITES_KEY)
    if (!raw) {
      localStorage.setItem(INVITES_KEY, JSON.stringify(LEARN_INVITES))
      return LEARN_INVITES
    }
    return JSON.parse(raw) as LearnUser[]
  } catch {
    return LEARN_INVITES
  }
}

export function getLearnSession(): LearnSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as LearnSession
  } catch {
    return null
  }
}

export function setLearnSession(session: LearnSession | null) {
  if (!session) localStorage.removeItem(SESSION_KEY)
  else localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  window.dispatchEvent(new Event('vridian-learn-auth'))
}

export function loginLearn(email: string, password: string): LearnSession | null {
  const user = readInvites().find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
  )
  if (!user) return null
  const session: LearnSession = { email: user.email, role: user.role, name: user.name }
  setLearnSession(session)
  return session
}

export function logoutLearn() {
  setLearnSession(null)
}

export function getInviteUser(email: string): LearnUser | undefined {
  return readInvites().find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function isEnrolled(email: string, courseId: string): boolean {
  const user = getInviteUser(email)
  if (!user) return false
  if (user.role === 'teacher') return true
  return user.enrolledCourseIds.includes(courseId)
}

type ProgressMap = Record<string, LessonProgress[]>

function readAllProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as ProgressMap
  } catch {
    return {}
  }
}

function writeAllProgress(map: ProgressMap) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(map))
  window.dispatchEvent(new Event('vridian-learn-progress'))
}

export function getProgressForUser(email: string): LessonProgress[] {
  return readAllProgress()[email.toLowerCase()] ?? []
}

export function isLessonComplete(email: string, lessonId: string): boolean {
  return getProgressForUser(email).some((p) => p.lessonId === lessonId)
}

export function markLessonComplete(email: string, lessonId: string) {
  const key = email.toLowerCase()
  const map = readAllProgress()
  const list = map[key] ?? []
  if (list.some((p) => p.lessonId === lessonId)) return
  map[key] = [...list, { lessonId, completedAt: new Date().toISOString() }]
  writeAllProgress(map)
}

export function courseProgressPercent(
  email: string,
  lessonIds: string[],
): number {
  if (lessonIds.length === 0) return 0
  const done = lessonIds.filter((id) => isLessonComplete(email, id)).length
  return Math.round((done / lessonIds.length) * 100)
}

export function demoCredentials() {
  return {
    student: { email: 'student@vridian.local', password: 'learn' },
    teacher: { email: 'teacher@vridian.local', password: 'classroom' },
  }
}

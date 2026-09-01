/** Education / classroom content model (light portal). */

export interface LearnLesson {
  id: string
  slug: string
  title: string
  /** Short note under the player */
  notes: string
  /** YouTube / Vimeo / SoundCloud / external URL — embedded when possible */
  videoUrl?: string
  /** Optional outbound “open materials” link */
  materialsUrl?: string
  /** Visible without enrollment */
  freePreview?: boolean
  duration?: string
}

export interface LearnCourse {
  id: string
  slug: string
  title: string
  blurb: string
  level: 'Intro' | 'Intermediate' | 'Advanced'
  length: string
  coverAccent: string
  published: boolean
  lessons: LearnLesson[]
}

export type LearnRole = 'student' | 'teacher'

export interface LearnUser {
  email: string
  /** Demo light-portal password (invite-only v1) */
  password: string
  name: string
  role: LearnRole
  /** Course ids this user may access */
  enrolledCourseIds: string[]
}

export interface LessonProgress {
  lessonId: string
  completedAt: string
}

export interface LearnSession {
  email: string
  role: LearnRole
  name: string
}

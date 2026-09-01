import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { LearnSession } from '../types/learn'
import {
  courseProgressPercent,
  getLearnSession,
  isEnrolled,
  isLessonComplete,
  loginLearn,
  logoutLearn,
  markLessonComplete,
} from '../lib/learnAuth'

interface LearnContextValue {
  session: LearnSession | null
  login: (email: string, password: string) => boolean
  logout: () => void
  enrolledIn: (courseId: string) => boolean
  lessonDone: (lessonId: string) => boolean
  completeLesson: (lessonId: string) => void
  progressFor: (lessonIds: string[]) => number
  refresh: () => void
}

const LearnContext = createContext<LearnContextValue | null>(null)

export function LearnProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<LearnSession | null>(() => getLearnSession())
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => {
    setSession(getLearnSession())
    setTick((t) => t + 1)
  }, [])

  useEffect(() => {
    const onAuth = () => refresh()
    const onProgress = () => setTick((t) => t + 1)
    window.addEventListener('vridian-learn-auth', onAuth)
    window.addEventListener('vridian-learn-progress', onProgress)
    return () => {
      window.removeEventListener('vridian-learn-auth', onAuth)
      window.removeEventListener('vridian-learn-progress', onProgress)
    }
  }, [refresh])

  const value = useMemo<LearnContextValue>(() => {
    void tick
    return {
      session,
      login: (email, password) => {
        const s = loginLearn(email, password)
        setSession(s)
        return Boolean(s)
      },
      logout: () => {
        logoutLearn()
        setSession(null)
      },
      enrolledIn: (courseId) => (session ? isEnrolled(session.email, courseId) : false),
      lessonDone: (lessonId) =>
        session ? isLessonComplete(session.email, lessonId) : false,
      completeLesson: (lessonId) => {
        if (!session) return
        markLessonComplete(session.email, lessonId)
        setTick((t) => t + 1)
      },
      progressFor: (lessonIds) =>
        session ? courseProgressPercent(session.email, lessonIds) : 0,
      refresh,
    }
  }, [session, tick, refresh])

  return <LearnContext.Provider value={value}>{children}</LearnContext.Provider>
}

export function useLearn() {
  const ctx = useContext(LearnContext)
  if (!ctx) throw new Error('useLearn must be used within LearnProvider')
  return ctx
}

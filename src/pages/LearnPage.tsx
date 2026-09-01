import { useEffect, useMemo, useState, type FormEvent } from 'react'
import MediaEmbed from '../components/MediaEmbed'
import { useLearn } from '../context/LearnContext'
import {
  getCourseBySlug,
  getLesson,
  getPublishedCourses,
} from '../lib/learnContent'
import { demoCredentials } from '../lib/learnAuth'
import { canEmbed } from '../lib/mediaEmbeds'
import type { LearnCourse, LearnLesson } from '../types/learn'

function parseLearnPath(pathname: string): { courseSlug?: string; lessonSlug?: string } {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean)
  // ["learn"] | ["learn", course] | ["learn", course, lesson]
  if (parts[0] !== 'learn') return {}
  return { courseSlug: parts[1], lessonSlug: parts[2] }
}

function pushLearnPath(courseSlug?: string, lessonSlug?: string) {
  let path = '/learn'
  if (courseSlug) path += `/${courseSlug}`
  if (courseSlug && lessonSlug) path += `/${lessonSlug}`
  if (window.location.pathname !== path) {
    window.history.pushState({ page: 'learn' }, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
}

function LoginPanel({ onClose }: { onClose?: () => void }) {
  const { login, session } = useLearn()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const demo = demoCredentials()

  if (session) return null

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!login(email, password)) {
      setError('Invite not found — check email / password.')
      return
    }
    onClose?.()
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-md border border-white/15 bg-void/90 p-6 sm:p-8 space-y-4"
    >
      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-acid/70">
        Student login · invite only
      </p>
      <label className="block">
        <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/40">Email</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1.5 w-full bg-transparent border border-white/20 px-3 py-2.5
                     font-mono text-sm text-white outline-none focus:border-acid"
          autoComplete="username"
        />
      </label>
      <label className="block">
        <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/40">
          Password
        </span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mt-1.5 w-full bg-transparent border border-white/20 px-3 py-2.5
                     font-mono text-sm text-white outline-none focus:border-acid"
          autoComplete="current-password"
        />
      </label>
      {error && (
        <p className="font-mono text-[10px] text-red-400 tracking-wide">{error}</p>
      )}
      <button
        type="submit"
        className="w-full font-mono text-[11px] tracking-[0.2em] uppercase py-3
                   bg-acid text-void hover:bg-white transition-colors"
      >
        Sign in
      </button>
      <p className="font-mono text-[9px] leading-relaxed tracking-wide text-white/35">
        Demo student: {demo.student.email} / {demo.student.password}
        <br />
        Teacher: {demo.teacher.email} / {demo.teacher.password}
      </p>
    </form>
  )
}

function CourseRow({
  course,
  enrolled,
  progress,
  onOpen,
}: {
  course: LearnCourse
  enrolled: boolean
  progress: number
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left group border-t border-white/10 py-8 sm:py-10
                 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4
                 hover:border-acid/40 transition-colors"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span
            className="font-mono text-[9px] tracking-[0.2em] uppercase px-2 py-0.5 border"
            style={{ color: course.coverAccent, borderColor: `${course.coverAccent}66` }}
          >
            {course.level}
          </span>
          <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/35">
            {course.length}
          </span>
          {enrolled ? (
            <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-acid">
              Enrolled · {progress}%
            </span>
          ) : (
            <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/30">
              Preview available
            </span>
          )}
        </div>
        <h3
          className="font-display text-white/90 group-hover:text-acid transition-colors leading-[0.95]"
          style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}
        >
          {course.title}
        </h3>
        <p className="font-body text-white/45 text-sm sm:text-base mt-3 max-w-xl leading-relaxed">
          {course.blurb}
        </p>
      </div>
      <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/40 group-hover:text-acid shrink-0">
        Open →
      </span>
    </button>
  )
}

function LessonStage({
  course,
  lesson,
  enrolled,
  done,
  onComplete,
  onPickLesson,
}: {
  course: LearnCourse
  lesson: LearnLesson
  enrolled: boolean
  done: boolean
  onComplete: () => void
  onPickLesson: (slug: string) => void
}) {
  const canAccess = enrolled || Boolean(lesson.freePreview)
  const idx = course.lessons.findIndex((l) => l.id === lesson.id)
  const next = course.lessons[idx + 1]
  const prev = course.lessons[idx - 1]

  if (!canAccess) {
    return (
      <div className="border border-dashed border-white/20 p-8 sm:p-12 text-center space-y-4 flex flex-col items-center">
        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-acid/70">
          Enrollment required
        </p>
        <p className="font-body text-white/50 text-sm max-w-md mx-auto leading-relaxed">
          Sign in with an invited student account to unlock this lesson. Free previews stay open
          without enrollment.
        </p>
        <LoginPanel />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
        <aside className="lg:w-64 shrink-0 space-y-1">
          <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/35 mb-3">
            Lessons
          </p>
          {course.lessons.map((l, i) => {
            const active = l.id === lesson.id
            const locked = !enrolled && !l.freePreview
            return (
              <button
                key={l.id}
                type="button"
                disabled={locked}
                onClick={() => onPickLesson(l.slug)}
                className={`w-full text-left px-3 py-2.5 font-mono text-[10px] tracking-[0.1em] uppercase
                            border-l-2 transition-colors
                            ${
                              active
                                ? 'border-acid text-acid bg-white/[0.03]'
                                : 'border-white/10 text-white/40 hover:text-white/70'
                            }
                            ${locked ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                {String(i + 1).padStart(2, '0')} · {l.title}
              </button>
            )
          })}
        </aside>

        <div className="flex-1 min-w-0 space-y-5">
          <div>
            <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/35 mb-2">
              {course.title}
              {lesson.duration ? ` · ${lesson.duration}` : ''}
            </p>
            <h2
              className="font-display text-white/95 leading-[0.95]"
              style={{ fontSize: 'clamp(28px, 4vw, 44px)' }}
            >
              {lesson.title}
            </h2>
          </div>

          {lesson.videoUrl && canEmbed(lesson.videoUrl) ? (
            <MediaEmbed url={lesson.videoUrl} title={lesson.title} />
          ) : lesson.videoUrl ? (
            <a
              href={lesson.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block font-mono text-[11px] tracking-[0.16em] uppercase text-acid border border-acid/40 px-4 py-3"
            >
              Open lesson media ↗
            </a>
          ) : (
            <div className="aspect-video border border-white/10 bg-deep flex items-center justify-center">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/30">
                Media coming soon
              </p>
            </div>
          )}

          <p className="font-body text-white/55 text-sm sm:text-base leading-relaxed max-w-2xl">
            {lesson.notes}
          </p>

          {lesson.materialsUrl && (
            <a
              href={lesson.materialsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block font-mono text-[10px] tracking-[0.16em] uppercase text-white/50 hover:text-acid"
            >
              Materials ↗
            </a>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!done ? (
              <button
                type="button"
                onClick={onComplete}
                className="font-mono text-[10px] tracking-[0.18em] uppercase px-4 py-2.5
                           bg-acid text-void hover:bg-white transition-colors"
              >
                Mark complete
              </button>
            ) : (
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-acid">
                Completed
              </span>
            )}
            {prev && (
              <button
                type="button"
                onClick={() => onPickLesson(prev.slug)}
                className="font-mono text-[10px] tracking-[0.16em] uppercase text-white/40 hover:text-white px-3 py-2"
              >
                ← Prev
              </button>
            )}
            {next && (
              <button
                type="button"
                onClick={() => onPickLesson(next.slug)}
                className="font-mono text-[10px] tracking-[0.16em] uppercase text-white/40 hover:text-white px-3 py-2"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LearnPage() {
  const { session, logout, enrolledIn, lessonDone, completeLesson, progressFor } = useLearn()
  const [path, setPath] = useState(() => parseLearnPath(window.location.pathname))
  const [showLogin, setShowLogin] = useState(false)

  useEffect(() => {
    const sync = () => setPath(parseLearnPath(window.location.pathname))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const courses = useMemo(() => getPublishedCourses(), [])
  const course = path.courseSlug ? getCourseBySlug(path.courseSlug) : undefined
  const lesson =
    course && path.lessonSlug ? getLesson(course, path.lessonSlug) : undefined

  const enrolled = course ? enrolledIn(course.id) : false

  const openCourse = (c: LearnCourse) => {
    const first = c.lessons[0]
    pushLearnPath(c.slug, first?.slug)
  }

  const openLesson = (lessonSlug: string) => {
    if (!course) return
    pushLearnPath(course.slug, lessonSlug)
  }

  return (
    <div className="relative min-h-screen bg-void text-white pt-[7.5rem] sm:pt-[8.5rem] pb-24">
      {/* Hero */}
      <section className="px-[6vw] pb-16 sm:pb-20 border-b border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
          <div className="max-w-2xl">
            <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-5">
              Classroom
            </span>
            <h1
              className="font-display leading-[0.92] tracking-tight text-white/95 mb-5"
              style={{ fontSize: 'clamp(40px, 7vw, 88px)' }}
            >
              Learn with VRIDIAN.
            </h1>
            <p className="font-mono text-[11px] sm:text-[12px] tracking-[0.18em] uppercase text-acid/75 mb-4">
              Craft for the floor and the headphones.
            </p>
            <p className="font-body text-white/45 text-sm sm:text-base leading-relaxed max-w-lg">
              Invite-only coursework — sound design, situational DJ craft, and production lab.
              Sign in to continue where you left off.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {session ? (
              <>
                <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/45">
                  {session.name} · {session.role}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="font-mono text-[10px] tracking-[0.16em] uppercase px-4 py-2 border border-white/20 text-white/60 hover:text-white hover:border-white/40"
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowLogin((v) => !v)}
                className="font-mono text-[11px] tracking-[0.2em] uppercase px-5 py-3 border border-acid text-acid hover:bg-acid hover:text-void transition-colors"
              >
                Sign in
              </button>
            )}
            {!path.courseSlug && (
              <a
                href="#learn-courses"
                className="font-mono text-[11px] tracking-[0.2em] uppercase px-5 py-3 text-white/50 hover:text-acid"
              >
                Browse courses
              </a>
            )}
            {path.courseSlug && (
              <button
                type="button"
                onClick={() => pushLearnPath()}
                className="font-mono text-[10px] tracking-[0.16em] uppercase text-white/40 hover:text-acid"
              >
                ← All courses
              </button>
            )}
          </div>
        </div>

        {showLogin && !session && (
          <div className="max-w-6xl mx-auto mt-10">
            <LoginPanel onClose={() => setShowLogin(false)} />
          </div>
        )}
      </section>

      <section id="learn-courses" className="px-[6vw] pt-10 sm:pt-14">
        <div className="max-w-6xl mx-auto">
          {!course && (
            <>
              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-white/35 mb-2">
                Courses
              </p>
              <div>
                {courses.map((c) => (
                  <CourseRow
                    key={c.id}
                    course={c}
                    enrolled={enrolledIn(c.id)}
                    progress={progressFor(c.lessons.map((l) => l.id))}
                    onOpen={() => openCourse(c)}
                  />
                ))}
              </div>
            </>
          )}

          {course && !lesson && (
            <div className="space-y-8">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-acid/70 mb-3">
                  {course.level} · {course.length}
                  {enrolled ? ` · ${progressFor(course.lessons.map((l) => l.id))}% complete` : ''}
                </p>
                <h2
                  className="font-display text-white/95 leading-[0.95] mb-4"
                  style={{ fontSize: 'clamp(32px, 5vw, 64px)' }}
                >
                  {course.title}
                </h2>
                <p className="font-body text-white/50 max-w-2xl leading-relaxed">{course.blurb}</p>
              </div>
              <ul className="border-t border-white/10">
                {course.lessons.map((l, i) => {
                  const access = enrolled || Boolean(l.freePreview)
                  return (
                    <li key={l.id} className="border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => openLesson(l.slug)}
                        className="w-full flex items-center justify-between gap-4 py-5 text-left hover:bg-white/[0.02]"
                      >
                        <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/70">
                          <span className="text-white/30 mr-3">{String(i + 1).padStart(2, '0')}</span>
                          {l.title}
                          {l.freePreview && !enrolled && (
                            <span className="ml-3 text-acid/70">Preview</span>
                          )}
                          {!access && (
                            <span className="ml-3 text-white/25">Locked</span>
                          )}
                        </span>
                        <span className="font-mono text-[9px] text-white/30 tracking-widest uppercase">
                          {lessonDone(l.id) ? 'Done' : l.duration ?? ''}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {course && lesson && (
            <LessonStage
              course={course}
              lesson={lesson}
              enrolled={enrolled}
              done={lessonDone(lesson.id)}
              onComplete={() => completeLesson(lesson.id)}
              onPickLesson={openLesson}
            />
          )}
        </div>
      </section>
    </div>
  )
}

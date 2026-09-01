import type { LearnCourse, LearnUser } from '../types/learn'

/** Seed catalog — replace / extend via admin later. */
export const LEARN_COURSES: LearnCourse[] = [
  {
    id: 'course-sound-design',
    slug: 'sound-design-foundations',
    title: 'Sound Design Foundations',
    blurb:
      'Synthesis, texture, and how to build atmospheres that still move a floor — deep, groovy, a little sad underneath.',
    level: 'Intro',
    length: '6 lessons · ~2.5 hrs',
    coverAccent: '#b8ff00',
    published: true,
    lessons: [
      {
        id: 'sd-01',
        slug: 'listening-first',
        title: 'Listening first',
        notes:
          'Before you touch a synth: how VRIDIAN listens — arrangement, space, and why melancholy sits under the lift.',
        videoUrl: 'https://www.youtube.com/watch?v=lgLiWMKh3Zc',
        freePreview: true,
        duration: '18 min',
      },
      {
        id: 'sd-02',
        slug: 'oscillators-and-shape',
        title: 'Oscillators & shape',
        notes: 'Waveforms, detune, and building a usable lead without crowding the low end.',
        videoUrl: 'https://www.youtube.com/watch?v=mIhy0f3U89s',
        duration: '24 min',
      },
      {
        id: 'sd-03',
        slug: 'filters-and-movement',
        title: 'Filters & movement',
        notes: 'Envelopes and LFOs that feel musical — technicality of simplicity.',
        duration: '22 min',
      },
      {
        id: 'sd-04',
        slug: 'fx-as-arrangement',
        title: 'FX as arrangement',
        notes: 'Reverb, delay, and saturation as storytelling — not decoration.',
        duration: '20 min',
      },
      {
        id: 'sd-05',
        slug: 'melancholy-under-the-lift',
        title: 'Melancholy under the lift',
        notes: 'Writing progressions that stay club-ready while carrying weight in headphones.',
        duration: '26 min',
      },
      {
        id: 'sd-06',
        slug: 'export-and-translate',
        title: 'Export & translate to the booth',
        notes: 'Gain staging, stems, and making studio patches survive a live system.',
        duration: '16 min',
      },
    ],
  },
  {
    id: 'course-dj-craft',
    slug: 'dj-craft-situational',
    title: 'DJ Craft — Situational Mixing',
    blurb:
      'Appropriate & situational DJing: reading rooms, building journeys, and when not to force the banger.',
    level: 'Intermediate',
    length: '5 lessons · ~2 hrs',
    coverAccent: '#7cffc4',
    published: true,
    lessons: [
      {
        id: 'dj-01',
        slug: 'reading-the-room',
        title: 'Reading the room',
        notes: 'Energy maps, first 20 minutes, and protecting the night’s arc.',
        videoUrl: 'https://www.youtube.com/watch?v=b7h6ssH5J3s',
        freePreview: true,
        duration: '15 min',
      },
      {
        id: 'dj-02',
        slug: 'harmonic-and-texture',
        title: 'Harmonic & texture blends',
        notes: 'Key, timbre, and why “same BPM” is not enough.',
        duration: '21 min',
      },
      {
        id: 'dj-03',
        slug: 'journey-not-playlist',
        title: 'Journey, not playlist',
        notes: 'Homage to journeys — chapters inside a set without killing the floor.',
        duration: '25 min',
      },
      {
        id: 'dj-04',
        slug: 'gear-and-failover',
        title: 'Gear & failover',
        notes: 'Booth etiquette, backups, and staying calm when the USB dies.',
        duration: '14 min',
      },
      {
        id: 'dj-05',
        slug: 'closing-with-intent',
        title: 'Closing with intent',
        notes: 'Last three tracks, lighting cues, and leaving people wanting one more.',
        duration: '18 min',
      },
    ],
  },
  {
    id: 'course-production',
    slug: 'production-lab',
    title: 'Production Lab',
    blurb:
      'From sketch to release-ready: arrangement, mix decisions, and finishing tracks that work in the car and on the floor.',
    level: 'Advanced',
    length: '4 lessons · ~1.5 hrs',
    coverAccent: '#d4ff4a',
    published: true,
    lessons: [
      {
        id: 'pr-01',
        slug: 'sketch-to-structure',
        title: 'Sketch → structure',
        notes: 'Turning a loop into an arc without losing the original feeling.',
        freePreview: true,
        duration: '20 min',
      },
      {
        id: 'pr-02',
        slug: 'low-end-and-space',
        title: 'Low end & space',
        notes: 'Kick/bass relationships and leaving air for the club system.',
        duration: '22 min',
      },
      {
        id: 'pr-03',
        slug: 'finishing',
        title: 'Finishing',
        notes: 'Reference listening, translation checks, and knowing when to stop.',
        duration: '19 min',
      },
      {
        id: 'pr-04',
        slug: 'release-mindset',
        title: 'Release mindset',
        notes: 'Labels, timing, and presenting work without killing the next idea.',
        duration: '12 min',
      },
    ],
  },
]

/** Invite-only demo roster for v1 light portal. */
export const LEARN_INVITES: LearnUser[] = [
  {
    email: 'teacher@vridian.local',
    password: 'classroom',
    name: 'VRIDIAN',
    role: 'teacher',
    enrolledCourseIds: LEARN_COURSES.map((c) => c.id),
  },
  {
    email: 'student@vridian.local',
    password: 'learn',
    name: 'Demo Student',
    role: 'student',
    enrolledCourseIds: ['course-sound-design', 'course-dj-craft'],
  },
]

export function getPublishedCourses(): LearnCourse[] {
  return LEARN_COURSES.filter((c) => c.published)
}

export function getCourseBySlug(slug: string): LearnCourse | undefined {
  return getPublishedCourses().find((c) => c.slug === slug)
}

export function getLesson(course: LearnCourse, lessonSlug: string) {
  return course.lessons.find((l) => l.slug === lessonSlug)
}

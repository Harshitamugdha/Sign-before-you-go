# Sign Before You Go

An end-of-semester **last-day signature wall**, built in pure React.

A 3D yearbook flips open, the semester plays out chapter by chapter (week 1 in August to the last day in December), and everyone signs the wall with what they loved about the semester: the classes, the people and the moments. Every section is animated.

## Deploy

The site deploys on Vercel from `main`: push and it goes live.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

Needs Node 18 or newer.

## Tour of the site

1. **Preloader**: a signature writes itself in, then you choose *Enter with sound* or *Enter quietly*.
2. **Hero**: a 3D yearbook that opens and dives into its pages as you scroll.
3. **The book**: six pinned chapters that turn like real pages, each with a hand-drawn doodle that draws itself in.
4. **Loved**: what the class loved this semester, as scrolling marquees, tilt cards, a deadlines counter and a draggable stack of notes.
5. **The wall**: every signature on a fabric wall. Filter by classes, people or moments, and click a card to read it in full. New notes appear live for everyone.
6. **Sign it**: write a note, draw your signature, and pin it. Your card flies onto the wall and your strokes replay.
7. **Goodbye**: "see you next sem", the names of everyone who signed, and back to top.

## Shared wall (Supabase)

Signatures are stored in a free [Supabase](https://supabase.com) database, so everyone sees the same wall and new notes appear live.

1. Create a Supabase project.
2. Open **SQL Editor**, paste [`supabase/schema.sql`](supabase/schema.sql) and run it. It creates the `signatures` table, lets anyone read and add notes, lets only a note's author remove it, and turns on live updates. Running it again is safe.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key from **Project Settings > API**.
4. `npm run dev` to try it locally.
5. On Vercel, add the same two variables in **Project Settings > Environment Variables**, then redeploy.

Without these variables the site still works, but notes are saved only in each visitor's browser.

**Removing notes:** your own notes show a *yours* tag. Open one and choose *Remove my note*. The browser you signed in keeps a private key for each of your notes, so nobody else can remove them (and if you clear your browser data, the site can't either). To remove any note as the wall's owner, delete its row in Supabase **Table Editor > signatures**.

## Edit the content

- Topics, example notes, chapters and the "loved" words live in `src/data/messages.js`.
- Example notes fill the wall until the class has signed 6 real ones.

## Music

The soundtrack is a nostalgic lofi loop: slow rolled piano chords, a recurring melody, worn-tape wobble, brushed drums and a little vinyl crackle. It has no lyrics and uses no audio files: everything is synthesised live with the Web Audio API in `src/lib/audio.js`. Page turns, pen strokes and pinning a note have their own small sound effects.

Music starts only when a visitor picks *Enter with sound*. The record button in the nav turns it on or off.

## Built with

| Part | Tech |
| --- | --- |
| 3D yearbook with bending pages, fabric wall | Three.js, @react-three/fiber, drei, custom GLSL |
| Pinned page turns, preloader, drawn doodles, card fly-in | GSAP (ScrollTrigger, SplitText, DrawSVG, Flip) |
| Card hover, modal, filters, counter, tilt | Motion |
| SplitText, BlurText, ScrollVelocity, ClickSpark, Magnet, CircularText, TextPressure, Stack | React Bits (`src/components/reactbits`) |
| Smooth scroll | Lenis |
| Signature pad and stroke replay | perfect-freehand |
| Shared, live signature storage | Supabase (Postgres, row level security, realtime) |
| Music and sound effects | Web Audio API |
| Icons | Phosphor |
| Build | Vite 6, React 19 |

## Project structure

```
src/
  components/      page sections, signature pad, cards, nav, cursor
  components/reactbits/   React Bits components
  three/           Yearbook, fabric wall, canvas textures
  data/messages.js topics, example notes, chapters
  hooks/           messages, Lenis, sound
  lib/             GSAP setup, Supabase backend, audio, ink helpers, fonts
supabase/schema.sql  database table and access rules
```

## Accessibility

- Respects `prefers-reduced-motion`: smooth scroll, 3D motion and long animations are turned down.
- The palette is mostly white with small touches of colour, and text meets WCAG AA contrast.
- Sound is always opt-in.
